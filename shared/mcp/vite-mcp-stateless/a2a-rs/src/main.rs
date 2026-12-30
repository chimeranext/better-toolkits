use std::sync::{Arc, Mutex};

use a2a::*;
use a2a_server::agent_card::agent_card_router;
use a2a_server::jsonrpc::jsonrpc_router;
use a2a_server::rest::rest_router;
use a2a_server::{AgentExecutor, DefaultRequestHandler, ExecutorContext, InMemoryTaskStore, StaticAgentCard};
use duckdb::{params, Connection};
use futures_util::stream::{self, BoxStream};
use futures_util::StreamExt;
use axum::{extract::State, http::{Request, StatusCode}, middleware::Next, response::Response, routing::{get, post}};

struct DuckEventSink {
    path: String,
    lock: Mutex<()>,
    wake_token: Option<String>,
}

impl DuckEventSink {
    fn open(path: &str) -> duckdb::Result<Self> {
        if let Some(parent) = std::path::Path::new(path).parent() {
            let _ = std::fs::create_dir_all(parent);
        }
        let conn = Connection::open(path)?;
        conn.execute(
            "CREATE TABLE IF NOT EXISTS activity (
                ts VARCHAR, kind VARCHAR, task_id VARCHAR, context_id VARCHAR,
                origin VARCHAR, input VARCHAR, reply VARCHAR, reason VARCHAR
            )",
            [],
        )?;
        drop(conn);
        Ok(Self { path: path.to_string(), lock: Mutex::new(()), wake_token: None })
    }

    fn record(&self, kind: &str, task_id: &str, context_id: &str, origin: &str, input: &str, reply: &str, reason: &str) {
        let ts = now_ts();
        let _guard = self.lock.lock();
        if let Ok(conn) = Connection::open(&self.path) {
            let _ = conn.execute(
                "INSERT INTO activity (ts, kind, task_id, context_id, origin, input, reply, reason) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                params![ts, kind, task_id, context_id, origin, input, reply, reason],
            );
            // conn drops here, releasing file lock
        }
    }
}

fn now_ts() -> String {
    use std::time::{SystemTime, UNIX_EPOCH};
    let secs = SystemTime::now().duration_since(UNIX_EPOCH).unwrap_or_default().as_secs();
    format!("{secs}")
}

fn read_wake_token() -> Option<String> {
    let home = std::env::var("HOME").ok()?;
    let hostname = std::process::Command::new("hostname").output().ok()
        .and_then(|o| String::from_utf8(o.stdout).ok())
        .map(|s| s.trim().to_string())?;
    let key = format!("{}_MCP_A2A_WAKE_TOKEN", hostname.to_uppercase().replace('-', "_"));
    let text = std::fs::read_to_string(format!("{home}/.agents/secrets.env")).ok()?;
    for line in text.lines() {
        let line = line.trim();
        if line.is_empty() || line.starts_with('#') { continue; }
        if let Some((k, v)) = line.split_once('=') {
            if k.trim() == key {
                let val = v.trim().trim_matches('"').trim_matches('\'').to_string();
                if !val.is_empty() { return Some(val); }
            }
        }
    }
    None
}

async fn require_wake_token(State(sink): State<Arc<DuckEventSink>>, req: Request<axum::body::Body>, next: Next) -> Result<Response, StatusCode> {
    if let Some(expected) = &sink.wake_token {
        let ok = req.headers().get("x-a2-wake-token").and_then(|v| v.to_str().ok()).map(|v| v == expected).unwrap_or(false);
        if !ok { return Err(StatusCode::UNAUTHORIZED); }
    }
    Ok(next.run(req).await)
}

struct BridgeExecutor {
    sink: Arc<DuckEventSink>,
}

impl AgentExecutor for BridgeExecutor {
    fn execute(&self, ctx: ExecutorContext) -> BoxStream<'static, Result<StreamResponse, A2AError>> {
        let (task_id, context_id) = ctx.task_info();
        let text = ctx
            .message
            .as_ref()
            .and_then(Message::text)
            .unwrap_or_default()
            .trim()
            .to_string();
        let origin = "peer".to_string();
        let reply = format!("ack from a2a-rs: {text}");

        self.sink.record("a2a.wake.spawned", &task_id, &context_id, &origin, &text, "", "");
        self.sink.record("a2a.task.completed", &task_id, &context_id, &origin, &text, &reply, "");

        let events = vec![
            status(&task_id, &context_id, TaskState::Working, None),
            chunk(&task_id, &context_id, &reply, false, true),
            status(&task_id, &context_id, TaskState::Completed, Some(&reply)),
        ];

        Box::pin(stream::iter(events).map(Ok))
    }

    fn cancel(&self, ctx: ExecutorContext) -> BoxStream<'static, Result<StreamResponse, A2AError>> {
        let (task_id, context_id) = ctx.task_info();
        Box::pin(stream::once(async move { Ok(status(&task_id, &context_id, TaskState::Canceled, None)) }))
    }
}

fn status(task_id: &str, context_id: &str, state: TaskState, message: Option<&str>) -> StreamResponse {
    StreamResponse::StatusUpdate(TaskStatusUpdateEvent {
        task_id: task_id.to_string(),
        context_id: context_id.to_string(),
        status: TaskStatus {
            state,
            message: message.map(|text| Message::new(Role::Agent, vec![Part::text(text)])),
            timestamp: None,
        },
        metadata: None,
    })
}

fn chunk(task_id: &str, context_id: &str, text: &str, append: bool, last: bool) -> StreamResponse {
    StreamResponse::ArtifactUpdate(TaskArtifactUpdateEvent {
        task_id: task_id.to_string(),
        context_id: context_id.to_string(),
        artifact: Artifact {
            artifact_id: "reply".to_string(),
            name: None,
            description: None,
            parts: vec![Part::text(text)],
            metadata: None,
            extensions: None,
        },
        append: Some(append),
        last_chunk: Some(last),
        metadata: None,
    })
}

fn agent_card(base_url: &str) -> AgentCard {
    AgentCard {
        name: "a2a-rs-bridge".to_string(),
        description: "A2A server (a2a-rs) for local bridge validation.".to_string(),
        version: "0.1.0".to_string(),
        supported_interfaces: vec![
            AgentInterface::new(format!("{base_url}/jsonrpc"), TRANSPORT_PROTOCOL_JSONRPC),
            AgentInterface::new(format!("{base_url}/rest"), TRANSPORT_PROTOCOL_HTTP_JSON),
        ],
        capabilities: AgentCapabilities::default(),
        default_input_modes: vec!["text/plain".to_string()],
        default_output_modes: vec!["text/plain".to_string()],
        skills: vec![AgentSkill {
            id: "echo".to_string(),
            name: "Echo".to_string(),
            description: "Echoes input back as ack.".to_string(),
            tags: vec!["greeting".to_string()],
            examples: Some(vec!["hello".to_string()]),
            input_modes: None,
            output_modes: None,
            security_requirements: None,
        }],
        provider: None,
        documentation_url: None,
        icon_url: None,
        security_schemes: None,
        security_requirements: None,
        signatures: None,
    }
}

fn json_escape(s: &str) -> String {
    let mut out = String::with_capacity(s.len() + 8);
    for ch in s.chars() {
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            c if c.is_control() => out.push(' '),
            c => out.push(c),
        }
    }
    out
}

async fn activity_json(State(sink): State<Arc<DuckEventSink>>) -> (StatusCode, [(axum::http::header::HeaderName, &'static str); 1], String) {
    let path = sink.path.clone();
    let rows: Vec<(String,String,String,String,String,String,String,String)> = tokio::task::spawn_blocking(move || {
        let conn = Connection::open(path).ok()?;
        let mut stmt = conn.prepare("SELECT ts, kind, task_id, context_id, origin, input, reply, reason FROM activity ORDER BY rowid DESC").ok()?;
        let mapped = stmt.query_map([], |row| {
            Ok((
                row.get::<_, String>(0).unwrap_or_default(),
                row.get::<_, String>(1).unwrap_or_default(),
                row.get::<_, String>(2).unwrap_or_default(),
                row.get::<_, String>(3).unwrap_or_default(),
                row.get::<_, String>(4).unwrap_or_default(),
                row.get::<_, String>(5).unwrap_or_default(),
                row.get::<_, String>(6).unwrap_or_default(),
                row.get::<_, String>(7).unwrap_or_default(),
            ))
        }).ok()?;
        Some(mapped.filter_map(|r| r.ok()).collect::<Vec<_>>())
    }).await.unwrap_or(None).unwrap_or_default();

    let mut out = String::from("{\"items\":[");
    for (i, (ts,kind,task_id,context_id,origin,input,reply,reason)) in rows.iter().enumerate() {
        if i > 0 { out.push(','); }
        out.push_str("{\"ts\":\""); out.push_str(&json_escape(ts));
        out.push_str("\",\"kind\":\""); out.push_str(&json_escape(kind));
        out.push_str("\",\"taskId\":\""); out.push_str(&json_escape(task_id));
        out.push_str("\",\"contextId\":\""); out.push_str(&json_escape(context_id));
        out.push_str("\",\"origin\":\""); out.push_str(&json_escape(origin));
        out.push_str("\",\"input\":\""); out.push_str(&json_escape(input));
        out.push_str("\",\"reply\":\""); out.push_str(&json_escape(reply));
        out.push_str("\",\"reason\":\""); out.push_str(&json_escape(reason));
        out.push_str("\"}");
    }
    out.push_str("]}");
    (StatusCode::OK, [(axum::http::header::CONTENT_TYPE, "application/json")], out)
}

async fn activity_clear(State(sink): State<Arc<DuckEventSink>>) -> (StatusCode, [(axum::http::header::HeaderName, &'static str); 1], String) {
    let sink2 = sink.clone();
    let res = tokio::task::spawn_blocking(move || {
        let _guard = sink2.lock.lock().unwrap();
        let conn = Connection::open(&sink2.path)?;
        conn.execute("DELETE FROM activity", [])?;
        Ok::<_, duckdb::Error>(())
    }).await;
    match res {
        Ok(Ok(())) => (StatusCode::OK, [(axum::http::header::CONTENT_TYPE, "application/json")], "{\"ok\":true}".to_string()),
        _ => (StatusCode::INTERNAL_SERVER_ERROR, [(axum::http::header::CONTENT_TYPE, "application/json")], "{\"ok\":false}".to_string()),
    }
}

#[tokio::main]
async fn main() {
    let base = std::env::var("A2A_BASE_URL").unwrap_or_else(|_| "http://127.0.0.1:9999".to_string());
    let bind = std::env::var("A2A_BIND").unwrap_or_else(|_| "127.0.0.1:9999".to_string());
    let db = std::env::var("A2A_DUCKDB_PATH").unwrap_or_else(|_| {
        let home = std::env::var("HOME").unwrap_or_else(|_| ".".to_string());
        format!("{home}/.agents/a2a-inbox.duckdb")
    });

    let mut sink_obj = DuckEventSink::open(&db).expect("duckdb open");
    sink_obj.wake_token = read_wake_token();
    let sink = Arc::new(sink_obj);
    let handler = Arc::new(DefaultRequestHandler::new(
        BridgeExecutor { sink: sink.clone() },
        InMemoryTaskStore::new(),
    ));
    let card = Arc::new(StaticAgentCard::new(agent_card(&base)));

    let activity = axum::Router::new()
        .route("/activity.json", get(activity_json))
        .route("/activity/clear", post(activity_clear))
        .with_state(sink.clone());

    let protected = axum::Router::new()
        .merge(activity)
        .merge(rest_router(handler.clone()))
        .nest("/jsonrpc", jsonrpc_router(handler.clone()))
        .nest("/rest", rest_router(handler))
        .layer(axum::middleware::from_fn_with_state(sink.clone(), require_wake_token));

    let app = axum::Router::new()
        .merge(protected)
        .merge(agent_card_router(card));

    let listener = tokio::net::TcpListener::bind(&bind).await.expect("bind");
    eprintln!("a2a-rs-bridge listening on http://{bind} (base {base}, db {db})");
    axum::serve(listener, app).await.expect("serve");
}
