const hre = require("hardhat");

async function main() {
  console.log("Deploying TokenFactory...");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const TokenFactory = await hre.ethers.getContractFactory("TokenFactory");
  const tokenFactory = await TokenFactory.deploy(deployer.address);

  await tokenFactory.waitForDeployment();

  const factoryAddress = await tokenFactory.getAddress();
  console.log("TokenFactory deployed to:", factoryAddress);

  console.log("\nDeployment Summary:");
  console.log("===================");
  console.log("TokenFactory Address:", factoryAddress);
  console.log("Fee Recipient:", deployer.address);
  console.log("Deployment Fee:", await tokenFactory.deploymentFee());

  return factoryAddress;
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
