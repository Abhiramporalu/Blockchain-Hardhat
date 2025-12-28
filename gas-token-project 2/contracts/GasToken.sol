// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/*
    Gas-optimized ERC20 with:
    - EIP-2612 Permit
    - Snapshot support
    - Mint & Burn
*/

contract GasToken {

    error ZeroAddress();
    error InsufficientBalance();
    error InsufficientAllowance();
    error PermitExpired();
    error InvalidSignature();

    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);
    event Snapshot(uint256 id);


    string public constant name = "GasToken";
    string public constant symbol = "GAS";
    uint8 public constant decimals = 18;

    uint256 public totalSupply;
    mapping(address => uint256) internal _balances;
    mapping(address => mapping(address => uint256)) internal _allowances;

    bytes32 public immutable DOMAIN_SEPARATOR;
    bytes32 internal constant PERMIT_TYPEHASH =
        keccak256(
            "Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)"
        );

    mapping(address => uint256) public nonces;

    uint256 private _currentSnapshotId;
    mapping(uint256 => mapping(address => uint256)) private _accountBalanceSnapshots;
    mapping(uint256 => uint256) private _totalSupplySnapshots;
    mapping(address => uint256) private _lastSnapshotId;

    constructor() {
        uint256 chainId;
        assembly {
            chainId := chainid()
        }

        DOMAIN_SEPARATOR = keccak256(
            abi.encode(
                keccak256(
                    "EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)"
                ),
                keccak256(bytes(name)),
                keccak256(bytes("1")),
                chainId,
                address(this)
            )
        );
    }

    function balanceOf(address user) public view returns (uint256) {
        return _balances[user];
    }

    function allowance(address owner, address spender) external view returns (uint256) {
        return _allowances[owner][spender];
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        _transfer(msg.sender, to, amount);
        return true;
    }

    function approve(address spender, uint256 amount) external returns (bool) {
        _approve(msg.sender, spender, amount);
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        uint256 allowed = _allowances[from][msg.sender];
        if (allowed < amount) revert InsufficientAllowance();

        unchecked {
            _allowances[from][msg.sender] = allowed - amount;
        }

        _transfer(from, to, amount);
        return true;
    }

    function _transfer(address from, address to, uint256 amount) internal {
        if (to == address(0)) revert ZeroAddress();

        _updateAccountSnapshot(from);
        _updateAccountSnapshot(to);

        uint256 fromBal = _balances[from];
        if (fromBal < amount) revert InsufficientBalance();

        unchecked {
            _balances[from] = fromBal - amount;
            _balances[to] += amount;
        }

        emit Transfer(from, to, amount);
    }

    function _approve(address owner, address spender, uint256 amount) internal {
        if (owner == address(0) || spender == address(0)) revert ZeroAddress();
        _allowances[owner][spender] = amount;
        emit Approval(owner, spender, amount);
    }

    function permit(
        address owner,
        address spender,
        uint256 value,
        uint256 deadline,
        uint8 v,
        bytes32 r,
        bytes32 s
    ) external {
        if (block.timestamp > deadline) revert PermitExpired();

        bytes32 digest = keccak256(
            abi.encodePacked(
                "\x19\x01",
                DOMAIN_SEPARATOR,
                keccak256(
                    abi.encode(
                        PERMIT_TYPEHASH,
                        owner,
                        spender,
                        value,
                        nonces[owner]++,
                        deadline
                    )
                )
            )
        );

        address recovered = ecrecover(digest, v, r, s);
        if (recovered == address(0) || recovered != owner) revert InvalidSignature();

        _approve(owner, spender, value);
    }

    function snapshot() external returns (uint256) {
        _currentSnapshotId++;
        _totalSupplySnapshots[_currentSnapshotId] = totalSupply;
        emit Snapshot(_currentSnapshotId);
        return _currentSnapshotId;
    }

    function _updateAccountSnapshot(address account) internal {
        uint256 currentId = _currentSnapshotId;
        if (_lastSnapshotId[account] < currentId) {
            _accountBalanceSnapshots[currentId][account] = _balances[account];
            _lastSnapshotId[account] = currentId;
        }
    }

    function balanceOfAt(address account, uint256 snapshotId) external view returns (uint256) {
        uint256 value = _accountBalanceSnapshots[snapshotId][account];
        return value == 0 ? _balances[account] : value;
    }

    function totalSupplyAt(uint256 snapshotId) external view returns (uint256) {
        uint256 value = _totalSupplySnapshots[snapshotId];
        return value == 0 ? totalSupply : value;
    }

    function mint(address to, uint256 amount) external {
        _updateAccountSnapshot(to);

        totalSupply += amount;
        _balances[to] += amount;

        emit Transfer(address(0), to, amount);
    }

    function burn(uint256 amount) external {
        _updateAccountSnapshot(msg.sender);

        uint256 bal = _balances[msg.sender];
        if (bal < amount) revert InsufficientBalance();

        unchecked {
            _balances[msg.sender] = bal - amount;
            totalSupply -= amount;
        }

        emit Transfer(msg.sender, address(0), amount);
    }
}
