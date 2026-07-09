// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title Election - a whitelisted, admin-managed on-chain voting system
/// @notice Every state change emits an event so the frontend can render a full,
///         verifiable transaction ledger of everything that happened on-chain.
contract Election {
    address public admin;
    string public electionTitle;

    enum ElectionState { NotStarted, Ongoing, Ended }
    ElectionState public state;

    struct Candidate {
        uint256 id;
        string name;
        string description;
        uint256 voteCount;
    }

    struct Voter {
        bool isWhitelisted;
        bool hasVoted;
        uint256 votedCandidateId;
        uint256 whitelistedAt;
    }

    mapping(uint256 => Candidate) private candidates;
    uint256 public candidatesCount;

    mapping(address => Voter) public voters;
    address[] public voterAddresses;

    uint256 public totalVotesCast;

    // ---- Events (these power the "all details" transaction ledger on the frontend) ----
    event ElectionCreated(string title, address indexed admin, uint256 timestamp);
    event CandidateAdded(uint256 indexed id, string name, uint256 timestamp);
    event VoterWhitelisted(address indexed voter, uint256 timestamp);
    event VoterRemoved(address indexed voter, uint256 timestamp);
    event ElectionStarted(uint256 timestamp);
    event ElectionEnded(uint256 timestamp);
    event VoteCast(address indexed voter, uint256 indexed candidateId, uint256 timestamp);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only the election admin can do this");
        _;
    }

    modifier inState(ElectionState _state) {
        require(state == _state, "This action isn't allowed in the current election state");
        _;
    }

    constructor(string memory _electionTitle) {
        admin = msg.sender;
        electionTitle = _electionTitle;
        state = ElectionState.NotStarted;
        emit ElectionCreated(_electionTitle, msg.sender, block.timestamp);
    }

    // ---------------------------------------------------------------------
    // Admin: candidates
    // ---------------------------------------------------------------------

    function addCandidate(string calldata _name, string calldata _description)
        external
        onlyAdmin
        inState(ElectionState.NotStarted)
    {
        require(bytes(_name).length > 0, "Candidate name required");
        candidatesCount += 1;
        candidates[candidatesCount] = Candidate(candidatesCount, _name, _description, 0);
        emit CandidateAdded(candidatesCount, _name, block.timestamp);
    }

    // ---------------------------------------------------------------------
    // Admin: voter whitelist
    // ---------------------------------------------------------------------

    function whitelistVoter(address _voter) public onlyAdmin {
        require(_voter != address(0), "Invalid address");
        require(!voters[_voter].isWhitelisted, "Already whitelisted");
        voters[_voter].isWhitelisted = true;
        voters[_voter].whitelistedAt = block.timestamp;
        voterAddresses.push(_voter);
        emit VoterWhitelisted(_voter, block.timestamp);
    }

    /// @notice Whitelist many addresses in one transaction (gas-efficient bulk import)
    function whitelistVotersBulk(address[] calldata _voters) external onlyAdmin {
        for (uint256 i = 0; i < _voters.length; i++) {
            if (_voters[i] != address(0) && !voters[_voters[i]].isWhitelisted) {
                voters[_voters[i]].isWhitelisted = true;
                voters[_voters[i]].whitelistedAt = block.timestamp;
                voterAddresses.push(_voters[i]);
                emit VoterWhitelisted(_voters[i], block.timestamp);
            }
        }
    }

    function removeVoter(address _voter) external onlyAdmin {
        require(voters[_voter].isWhitelisted, "Not whitelisted");
        require(!voters[_voter].hasVoted, "Cannot remove a voter who already voted");
        voters[_voter].isWhitelisted = false;
        emit VoterRemoved(_voter, block.timestamp);
    }

    // ---------------------------------------------------------------------
    // Admin: election lifecycle
    // ---------------------------------------------------------------------

    function startElection() external onlyAdmin inState(ElectionState.NotStarted) {
        require(candidatesCount >= 2, "Add at least 2 candidates first");
        state = ElectionState.Ongoing;
        emit ElectionStarted(block.timestamp);
    }

    function endElection() external onlyAdmin inState(ElectionState.Ongoing) {
        state = ElectionState.Ended;
        emit ElectionEnded(block.timestamp);
    }

    // ---------------------------------------------------------------------
    // Voting
    // ---------------------------------------------------------------------

    function vote(uint256 _candidateId) external inState(ElectionState.Ongoing) {
        Voter storage sender = voters[msg.sender];
        require(sender.isWhitelisted, "You are not on the voter whitelist");
        require(!sender.hasVoted, "You have already voted");
        require(_candidateId > 0 && _candidateId <= candidatesCount, "Invalid candidate");

        sender.hasVoted = true;
        sender.votedCandidateId = _candidateId;
        candidates[_candidateId].voteCount += 1;
        totalVotesCast += 1;

        emit VoteCast(msg.sender, _candidateId, block.timestamp);
    }

    // ---------------------------------------------------------------------
    // Read-only views (used by the dashboard / transparency page)
    // ---------------------------------------------------------------------

    function getCandidate(uint256 _id) external view returns (Candidate memory) {
        require(_id > 0 && _id <= candidatesCount, "Invalid candidate");
        return candidates[_id];
    }

    function getAllCandidates() external view returns (Candidate[] memory) {
        Candidate[] memory result = new Candidate[](candidatesCount);
        for (uint256 i = 1; i <= candidatesCount; i++) {
            result[i - 1] = candidates[i];
        }
        return result;
    }

    function getVoterCount() external view returns (uint256) {
        return voterAddresses.length;
    }

    function getAllVoterAddresses() external view returns (address[] memory) {
        return voterAddresses;
    }

    function getVoterStatus(address _voter)
        external
        view
        returns (bool isWhitelisted, bool hasVoted, uint256 votedCandidateId)
    {
        Voter memory v = voters[_voter];
        return (v.isWhitelisted, v.hasVoted, v.votedCandidateId);
    }

    /// @notice Only meaningful once the election has ended
    function getWinner() external view inState(ElectionState.Ended) returns (Candidate memory winner) {
        require(candidatesCount > 0, "No candidates");
        uint256 winningId = 1;
        for (uint256 i = 2; i <= candidatesCount; i++) {
            if (candidates[i].voteCount > candidates[winningId].voteCount) {
                winningId = i;
            }
        }
        return candidates[winningId];
    }
}
