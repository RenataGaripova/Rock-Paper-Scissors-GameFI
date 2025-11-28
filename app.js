let userScore = 0;
let computerScore = 0;

const userScore_span = document.getElementById('user-score');
const computerScore_span = document.getElementById('computer-score');
const result_p = document.getElementById('resultText');

const rock_div = document.getElementById('r');
const paper_div = document.getElementById('p');
const scissors_div = document.getElementById('s');
const connectBtn = document.getElementById("connectBtn");


const contractAddress = "paste_your_contract_address";
const contractABI = [
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "player",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "enum RockPaperScissors.Move",
				"name": "playerMove",
				"type": "uint8"
			},
			{
				"indexed": false,
				"internalType": "enum RockPaperScissors.Move",
				"name": "computerMove",
				"type": "uint8"
			},
			{
				"indexed": false,
				"internalType": "string",
				"name": "result",
				"type": "string"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "payout",
				"type": "uint256"
			}
		],
		"name": "GamePlayed",
		"type": "event"
	},
	{
		"inputs": [],
		"name": "BET_AMOUNT",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "enum RockPaperScissors.Move",
				"name": "_playerMove",
				"type": "uint8"
			}
		],
		"name": "play",
		"outputs": [],
		"stateMutability": "payable",
		"type": "function"
	},
	{
		"stateMutability": "payable",
		"type": "receive"
	}
];


let provider;
let signer;
let contract;

async function connectWallet() {
    if (!window.ethereum) {
        alert("MetaMask not found!");
        return;
    }

    await window.ethereum.request({ method: "eth_requestAccounts" });

    provider = new ethers.providers.Web3Provider(window.ethereum);
    signer = provider.getSigner();
    contract = new ethers.Contract(contractAddress, contractABI, signer);

    connectBtn.textContent = "Wallet Connected";
    connectBtn.disabled = true;
}
connectBtn.onclick = connectWallet;

/* ----------------------------- GAME LOGIC ----------------------------- */

function convertLetterToMove(letter) {
    if (letter === 'r') return 0; // Rock
    if (letter === 'p') return 1; // Paper
    return 2;                    // Scissors
}

function convertMoveNumber(num) {
    return num === 0 ? "Rock" : num === 1 ? "Paper" : "Scissors";
}

async function game(userChoice) {
    if (!contract) {
        alert("Please connect wallet first!");
        return;
    }

    // Show loading
    result_p.innerHTML = "⏳ Waiting for blockchain transaction...";
    
    // Convert user input to enum
    const moveEnum = convertLetterToMove(userChoice);

    try {
        // Call contract function
        const tx = await contract.play(moveEnum, { value: ethers.utils.parseEther("0.0001") });
        
        // Wait for block to be mined
        const receipt = await tx.wait();

        // Read event from blockchain
        const event = receipt.events.find(e => e.event === "GamePlayed");

        const playerMove = event.args.playerMove;
        const computerMove = event.args.computerMove;
        const result = event.args.result;

        // Convert computer move to r/p/s for UI handling
        let compLetter = computerMove === 0 ? "r" : computerMove === 1 ? "p" : "s";

        if (result.includes("Win")) {
            userScore++;
            result_p.innerHTML =
                `${convertMoveNumber(playerMove)} beats ${convertMoveNumber(computerMove)}. You win!`;
        } 
        else if (result.includes("lost") || result.includes("Wins") ) {
            computerScore++;
            result_p.innerHTML =
                `${convertMoveNumber(playerMove)} loses to ${convertMoveNumber(computerMove)}. You lost...`;
        } 
        else {
            result_p.innerHTML =
                `${convertMoveNumber(playerMove)} equals ${convertMoveNumber(computerMove)}. Draw.`;
        }

        // Update scoreboard UI
        userScore_span.innerHTML = userScore;
        computerScore_span.innerHTML = computerScore;

    } catch (err) {
        console.error(err);
        result_p.innerHTML = "❌ Transaction failed or rejected.";
    }
}

/* ----------------------------- CHOICE EVENTS ----------------------------- */

rock_div.onclick = () => game('r');
paper_div.onclick = () => game('p');
scissors_div.onclick = () => game('s');
