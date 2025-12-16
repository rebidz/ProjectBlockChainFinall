// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Voting {
    struct Proposal {
        string description;
        uint256 voteCount;
    }

    struct VotingSession {
        string title;
        string description;
        Proposal[] proposals;
        bool isActive;
        address creator;
        uint256 endTime;
        mapping(address => bool) hasVoted;
    }

    VotingSession[] public votingSessions;

    event VotingCreated(uint256 indexed sessionId, string title, address creator);
    event Voted(uint256 indexed sessionId, uint256 proposalId, address voter);
    event VotingEnded(uint256 indexed sessionId);

    function createVoting(
        string memory _title,
        string memory _description,
        string[] memory _proposals,
        uint256 _durationInMinutes
    ) external returns (uint256) {
        require(bytes(_title).length > 0, "Title is required");
        require(_proposals.length >= 2, "At least 2 proposals required");

        uint256 sessionId = votingSessions.length;

        VotingSession storage newSession = votingSessions.push();
        newSession.title = _title;
        newSession.description = _description;
        newSession.creator = msg.sender;
        newSession.isActive = true;
        newSession.endTime = block.timestamp + (_durationInMinutes * 1 minutes);

        for (uint256 i = 0; i < _proposals.length; i++) {
            newSession.proposals.push(Proposal({
                description: _proposals[i],
                voteCount: 0
            }));
        }

        emit VotingCreated(sessionId, _title, msg.sender);
        return sessionId;
    }

    function vote(uint256 _sessionId, uint256 _proposalId) external {
        require(_sessionId < votingSessions.length, "Invalid session ID");
        VotingSession storage session = votingSessions[_sessionId];

        require(session.isActive, "Voting is not active");
        require(block.timestamp < session.endTime, "Voting has ended");
        require(!session.hasVoted[msg.sender], "You have already voted");
        require(_proposalId < session.proposals.length, "Invalid proposal ID");

        session.proposals[_proposalId].voteCount++;
        session.hasVoted[msg.sender] = true;

        emit Voted(_sessionId, _proposalId, msg.sender);
    }

    function getVotingInfo(uint256 _sessionId) external view returns (
        string memory title,
        string memory description,
        bool isActive,
        address creator,
        uint256 endTime,
        uint256 proposalCount
    ) {
        require(_sessionId < votingSessions.length, "Invalid session ID");
        VotingSession storage session = votingSessions[_sessionId];

        return (
            session.title,
            session.description,
            session.isActive,
            session.creator,
            session.endTime,
            session.proposals.length
        );
    }

    function getProposalInfo(uint256 _sessionId, uint256 _proposalId) external view returns (
        string memory description,
        uint256 voteCount
    ) {
        require(_sessionId < votingSessions.length, "Invalid session ID");
        VotingSession storage session = votingSessions[_sessionId];
        require(_proposalId < session.proposals.length, "Invalid proposal ID");

        Proposal storage proposal = session.proposals[_proposalId];
        return (proposal.description, proposal.voteCount);
    }

    function hasUserVoted(uint256 _sessionId, address _user) external view returns (bool) {
        require(_sessionId < votingSessions.length, "Invalid session ID");
        return votingSessions[_sessionId].hasVoted[_user];
    }

    function endVoting(uint256 _sessionId) external {
        require(_sessionId < votingSessions.length, "Invalid session ID");
        VotingSession storage session = votingSessions[_sessionId];

        require(msg.sender == session.creator, "Only creator can end voting");
        require(session.isActive, "Voting already ended");

        session.isActive = false;
        emit VotingEnded(_sessionId);
    }

    function getVotingCount() external view returns (uint256) {
        return votingSessions.length;
    }

    function getResults(uint256 _sessionId) external view returns (uint256[] memory) {
        require(_sessionId < votingSessions.length, "Invalid session ID");
        VotingSession storage session = votingSessions[_sessionId];

        uint256[] memory results = new uint256[](session.proposals.length);
        for (uint256 i = 0; i < session.proposals.length; i++) {
            results[i] = session.proposals[i].voteCount;
        }

        return results;
    }
}