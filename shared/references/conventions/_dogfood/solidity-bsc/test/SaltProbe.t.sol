// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;

import {SaltProbe} from "../src/SaltProbe.sol";

/// @notice Tests sin forge-std (ver receipt.md: sin dependencias externas).
/// Un assert fallido revierte y forge test lo reporta como FAIL.
contract SaltProbeTest {
    bytes32 internal constant SALT_A = bytes32(uint256(1));
    bytes32 internal constant SALT_B = bytes32(uint256(2));
    bytes32 internal constant INIT_HASH = keccak256("SaltProbe-init");

    function testDeterministicSameInputsSameAddress() public {
        SaltProbe probe = new SaltProbe();
        address deployer = address(0x000000000000000000000000000000000000dEaD);
        address first = probe.computeCreate2Address(SALT_A, INIT_HASH, deployer);
        address second = probe.computeCreate2Address(SALT_A, INIT_HASH, deployer);
        if (first != second) revert("CREATE2 not deterministic");
        if (first == address(0)) revert("CREATE2 address is zero");
    }

    function testSaltChangeChangesAddress() public {
        SaltProbe probe = new SaltProbe();
        address deployer = address(0x000000000000000000000000000000000000dEaD);
        address withA = probe.computeCreate2Address(SALT_A, INIT_HASH, deployer);
        address withB = probe.computeCreate2Address(SALT_B, INIT_HASH, deployer);
        if (withA == withB) revert("salt change must change CREATE2 address");
    }

    function testDeployerChangeChangesAddress() public {
        SaltProbe probe = new SaltProbe();
        address deployerA = address(0x000000000000000000000000000000000000dEaD);
        address deployerB = address(0x000000000000000000000000000000000000bEEF);
        address withA = probe.computeCreate2Address(SALT_A, INIT_HASH, deployerA);
        address withB = probe.computeCreate2Address(SALT_A, INIT_HASH, deployerB);
        if (withA == withB) revert("deployer change must change CREATE2 address");
    }

    function testReferenceAndUsdcConstants() public {
        SaltProbe probe = new SaltProbe();
        // EIP-55 vector (R1): el literal checksummed compila solo si es valido;
        // la igualdad numerica fija el valor esperado.
        if (probe.REFERENCE() != 0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed) {
            revert("REFERENCE mismatch");
        }
        if (!probe.isBscUsdc(probe.USDC_BSC())) revert("USDC_BSC mismatch");
        if (probe.isBscUsdc(probe.REFERENCE())) revert("REFERENCE is not USDC_BSC");
    }
}
