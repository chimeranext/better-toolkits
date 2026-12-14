import { Contract, JsonRpcProvider, getAddress } from "ethers";

// R6: RPC publico canonico de BSC segun el record platform/solidity-bsc.
const RPC_URL = "https://bsc-dataseed.bnbchain.org";
// R7: USDC puenteado en BSC. Nunca asumir decimales: leerlos on-chain.
// R1: literal con checksum EIP-55; getAddress() lanza si el checksum es invalido.
const USDC_BSC = "0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d";

const provider = new JsonRpcProvider(RPC_URL);
const network = await provider.getNetwork();
const usdc = new Contract(
  USDC_BSC,
  ["function decimals() view returns (uint8)"],
  provider,
);
const decimals = await usdc.decimals();

console.log(
  JSON.stringify({
    rpcUrl: RPC_URL,
    chainId: network.chainId.toString(),
    usdc: getAddress(USDC_BSC),
    decimals: Number(decimals),
  }),
);
