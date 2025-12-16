"use client";

import { useState, useEffect } from "react";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { VotingContract } from "./components/VotingContract";
import { VotingList } from "./components/VotingList";
import { CreateVoting } from "./components/CreateVoting";
import { Address } from "@scaffold-ui/components";

export default function Home() {
  const { address, isConnected } = useAccount();
  const [activeTab, setActiveTab] = useState<"list" | "create">("list");

  return (
      <div className="min-h-screen bg-gradient-to-br from-base-200 to-base-300 text-base-content">
        <header className="border-b border-base-300">
          <div className="container mx-auto px-4 py-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div>
                <h1 className="text-3xl font-bold">
                  <span className="block text-4xl font-bold text-primary"> Decentralized Voting DApp</span>
                </h1>
                <p className="text-base-content/70 mt-2">
                  Secure, transparent voting on the blockchain
                </p>
              </div>
              <div className="flex items-center gap-4">
                {isConnected && address && (
                    <div className="hidden md:block">
                      <Address address={address} />
                    </div>
                )}
                <ConnectButton
                    showBalance={false}
                    accountStatus="full"
                />
              </div>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          {!isConnected ? (
              <div className="text-center max-w-2xl mx-auto mt-20">
                <div className="bg-base-100 rounded-2xl p-12 shadow-lg">
                  <div className="text-6xl mb-6">🔒</div>
                  <h2 className="text-2xl font-bold mb-4">Connect Your Wallet</h2>
                  <p className="text-base-content/70 mb-8">
                    Please connect your wallet to access the decentralized voting system.
                    Your identity remains anonymous while ensuring one vote per address.
                  </p>
                  <div className="flex justify-center">
                    <ConnectButton
                        label="Connect Wallet to Start"
                        showBalance={true}
                    />
                  </div>
                </div>
              </div>
          ) : (
              <>
                <div className="mb-8 p-6 bg-base-100 rounded-2xl shadow-md">
                  <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div>
                      <h2 className="text-xl font-semibold">Welcome to Voting DApp</h2>
                      <p className="text-base-content/70 text-sm mt-1">
                        Connected as: <span className="text-primary font-mono">{address?.slice(0, 8)}...{address?.slice(-6)}</span>
                      </p>
                    </div>

                    <div className="flex space-x-2 bg-base-200 p-1 rounded-box">
                      <button
                          onClick={() => setActiveTab("list")}
                          className={`px-4 py-2 rounded-btn transition-all ${activeTab === "list"
                              ? "bg-primary text-primary-content"
                              : "hover:bg-base-300"}`}
                      >
                         Active Votes
                      </button>
                      <button
                          onClick={() => setActiveTab("create")}
                          className={`px-4 py-2 rounded-btn transition-all ${activeTab === "create"
                              ? "bg-secondary text-secondary-content"
                              : "hover:bg-base-300"}`}
                      >
                         Create New
                      </button>
                    </div>
                  </div>
                </div>

                {activeTab === "list" ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      <div className="lg:col-span-2">
                        <VotingList />
                      </div>
                      <div>
                        <VotingContract />
                      </div>
                    </div>
                ) : (
                    <CreateVoting />
                )}
              </>
          )}
        </main>

        <footer className="border-t border-base-300 mt-12">
          <div className="container mx-auto px-4 py-8">
            <div className="text-center text-base-content/50">
              <p>Decentralized Voting System • Built with Scaffold-ETH 2</p>
              <p className="text-sm mt-2">Each address can vote only once per session</p>
            </div>
          </div>
        </footer>
      </div>
  );
}