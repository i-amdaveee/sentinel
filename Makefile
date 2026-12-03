.PHONY: build test fmt predict deploy-price-feed deploy-vault deploy-breaker fund-callback fund-reactive demo-crash

build:
	forge build

test:
	forge test

fmt:
	forge fmt

predict:
	forge script script/PredictAddresses.s.sol

deploy-price-feed:
	forge script script/DeployPriceFeed.s.sol --rpc-url $$BASE_SEPOLIA_RPC_URL --broadcast

deploy-vault:
	forge script script/DeployGuardedVault.s.sol --rpc-url $$BASE_SEPOLIA_RPC_URL --broadcast

deploy-breaker:
	forge script script/DeployCrashBreaker.s.sol --rpc-url $$REACTIVE_RPC_URL --broadcast

fund-callback:
	forge script script/FundCallbackProxy.s.sol --rpc-url $$BASE_SEPOLIA_RPC_URL --broadcast

fund-reactive:
	forge script script/FundReactive.s.sol --rpc-url $$REACTIVE_RPC_URL --broadcast

demo-crash:
	forge script script/TriggerCrash.s.sol --rpc-url $$BASE_SEPOLIA_RPC_URL --broadcast
