import React, { useState } from "react";
import { generateMnemonic, validateMnemonic, mnemonicToSeedSync } from "@scure/bip39";
import { wordlist as english } from "@scure/bip39/wordlists/english.js";
import { derivePath } from "ed25519-hd-key";
import bs58 from "bs58";
import { Keypair } from "@solana/web3.js";
import { bytesToHex } from "@noble/hashes/utils.js";

export default function SolanaWallet() {
  const [mnemonic, setMnemonic] = useState("");
  const [wallets, setWallets] = useState([]);

  function GenerateMnemonic() {
    const m = generateMnemonic(english);
    setMnemonic(m);
  }

  function GenerateWallet() {
    if (!validateMnemonic(mnemonic, english)) {
      alert("Invalid mnemonic!");
      return;
    }

    const seed = mnemonicToSeedSync(mnemonic);
    const seedHex = bytesToHex(seed);
    const index = wallets.length;
    const path = `m/44'/501'/${index}'/0'`;

    const derived = derivePath(path, seedHex);
    const keypair = Keypair.fromSeed(derived.key);

    const newWallet = {
      index,
      path,
      publicKey: keypair.publicKey.toBase58(),
      privateKey: bs58.encode(keypair.secretKey),
    };

    setWallets((prev) => [...prev, newWallet]);
  }

  const words = mnemonic ? mnemonic.split(" ") : [];

  return (
    <div className="wallet-container">
      <h1 className="title">⚡ Solana Wallet Generator</h1>

      <button className="btn" onClick={GenerateMnemonic}>
        Generate Mnemonic
      </button>

      {mnemonic && (
        <div className="mnemonic-box">
          <h3>Mnemonic Phrase</h3>

          <div className="mnemonic-grid">
            {words.map((w, i) => (
              <div key={i} className="mnemonic-word">
                {i + 1}. {w}
              </div>
            ))}
          </div>
        </div>
      )}

      <button className="btn secondary" onClick={GenerateWallet}>
        Generate Wallet
      </button>

      <div className="wallet-list">
        {wallets.map((w) => (
          <div key={w.index} className="wallet-card">
            <h3>Wallet #{w.index}</h3>
            <p><b>Path:</b> {w.path}</p>
            <p><b>Public Key:</b> {w.publicKey}</p>
            <p><b>Private Key:</b> {w.privateKey}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
