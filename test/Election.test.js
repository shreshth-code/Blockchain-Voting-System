const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Election", function () {
  let election, admin, voter1, voter2, voter3, outsider;

  beforeEach(async function () {
    [admin, voter1, voter2, voter3, outsider] = await ethers.getSigners();
    const Election = await ethers.getContractFactory("Election");
    election = await Election.deploy("Test Election 2026");
    await election.waitForDeployment();
  });

  describe("Deployment", function () {
    it("sets the deployer as admin", async function () {
      expect(await election.admin()).to.equal(admin.address);
    });

    it("starts in NotStarted state", async function () {
      expect(await election.state()).to.equal(0); // NotStarted
    });
  });

  describe("Candidates", function () {
    it("lets the admin add candidates before the election starts", async function () {
      await election.addCandidate("Alice", "Independent");
      await election.addCandidate("Bob", "Reform Party");
      expect(await election.candidatesCount()).to.equal(2);
    });

    it("blocks non-admins from adding candidates", async function () {
      await expect(
        election.connect(outsider).addCandidate("Eve", "Nobody")
      ).to.be.revertedWith("Only the election admin can do this");
    });
  });

  describe("Voter whitelist", function () {
    it("lets the admin whitelist a voter", async function () {
      await election.whitelistVoter(voter1.address);
      const status = await election.getVoterStatus(voter1.address);
      expect(status.isWhitelisted).to.equal(true);
    });

    it("supports bulk whitelisting", async function () {
      await election.whitelistVotersBulk([voter1.address, voter2.address, voter3.address]);
      expect(await election.getVoterCount()).to.equal(3);
    });

    it("blocks non-admins from whitelisting", async function () {
      await expect(
        election.connect(outsider).whitelistVoter(voter1.address)
      ).to.be.revertedWith("Only the election admin can do this");
    });
  });

  describe("Election lifecycle + voting", function () {
    beforeEach(async function () {
      await election.addCandidate("Alice", "Independent");
      await election.addCandidate("Bob", "Reform Party");
      await election.whitelistVotersBulk([voter1.address, voter2.address]);
    });

    it("won't start with fewer than 2 candidates", async function () {
      const Election = await ethers.getContractFactory("Election");
      const fresh = await Election.deploy("Fresh Election");
      await fresh.addCandidate("Solo Candidate", "");
      await expect(fresh.startElection()).to.be.revertedWith(
        "Add at least 2 candidates first"
      );
    });

    it("only lets whitelisted voters cast a vote once the election is ongoing", async function () {
      await election.startElection();
      await election.connect(voter1).vote(1);
      const status = await election.getVoterStatus(voter1.address);
      expect(status.hasVoted).to.equal(true);
      expect(status.votedCandidateId).to.equal(1);
    });

    it("blocks voting before the election starts", async function () {
      await expect(election.connect(voter1).vote(1)).to.be.revertedWith(
        "This action isn't allowed in the current election state"
      );
    });

    it("blocks non-whitelisted addresses from voting", async function () {
      await election.startElection();
      await expect(election.connect(outsider).vote(1)).to.be.revertedWith(
        "You are not on the voter whitelist"
      );
    });

    it("blocks double voting", async function () {
      await election.startElection();
      await election.connect(voter1).vote(1);
      await expect(election.connect(voter1).vote(2)).to.be.revertedWith(
        "You have already voted"
      );
    });

    it("tallies votes correctly and reports the winner after the election ends", async function () {
      await election.startElection();
      await election.connect(voter1).vote(2); // Bob
      await election.connect(voter2).vote(2); // Bob
      await election.endElection();

      const winner = await election.getWinner();
      expect(winner.name).to.equal("Bob");
      expect(winner.voteCount).to.equal(2);
      expect(await election.totalVotesCast()).to.equal(2);
    });
  });
});
