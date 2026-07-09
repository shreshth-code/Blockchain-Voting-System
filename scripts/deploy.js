const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const electionTitle = process.env.ELECTION_TITLE || "JUET Student Council Election 2026";

  console.log(`Deploying "${electionTitle}" to network: ${hre.network.name}...`);

  const Election = await hre.ethers.getContractFactory("Election");
  const election = await Election.deploy(electionTitle);
  await election.waitForDeployment();

  const address = await election.getAddress();
  const deployTx = election.deploymentTransaction();

  console.log("Election contract deployed!");
  console.log("  Address:      ", address);
  console.log("  Tx hash:      ", deployTx?.hash);
  console.log("  Network:      ", hre.network.name);

  // Write contract address + ABI straight into the frontend so it's always in sync
  const artifact = await hre.artifacts.readArtifact("Election");
  const frontendDataDir = path.join(__dirname, "..", "frontend", "src");
  const outFile = path.join(frontendDataDir, "contractData.json");

  const network = await hre.ethers.provider.getNetwork();
  const deployReceipt = deployTx ? await deployTx.wait() : null;
  const deployedBlock = deployReceipt ? deployReceipt.blockNumber : await hre.ethers.provider.getBlockNumber();

  fs.writeFileSync(
    outFile,
    JSON.stringify(
      {
        address,
        network: hre.network.name,
        chainId: Number(network.chainId),
        deployedBlock,
        abi: artifact.abi,
      },
      null,
      2
    )
  );

  console.log(`  Frontend config written to: ${outFile}`);
  console.log("\nNext step: cd frontend && npm run dev");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
