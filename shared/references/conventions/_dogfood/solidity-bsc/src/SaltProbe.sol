// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;

/// @notice Dogfood minimo para platform/solidity-bsc (R1, R10).
/// Sin storage de fondos, sin llaves, sin secretos.
contract SaltProbe {
    /// @notice Vector oficial EIP-55 con checksum mixto valido (R1).
    address public constant REFERENCE = 0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed;

    /// @notice USDC puenteado en BSC (record R7); verificar decimals() on-chain.
    address public constant USDC_BSC = 0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d;

    /// @notice Direccion CREATE2 determinista (mecanica R10):
    /// keccak256(0xff ++ deployer ++ salt ++ initCodeHash)[12:]
    /// Cambiar el salt cambia la direccion; reusar el mismo salt con el
    /// mismo initCodeHash redeployaria a la misma direccion.
    function computeCreate2Address(bytes32 salt, bytes32 initCodeHash, address deployer)
        public
        pure
        returns (address)
    {
        return address(
            uint160(
                uint256(
                    keccak256(abi.encodePacked(bytes1(0xff), deployer, salt, initCodeHash))
                )
            )
        );
    }

    function isBscUsdc(address token) public pure returns (bool) {
        return token == USDC_BSC;
    }
}
