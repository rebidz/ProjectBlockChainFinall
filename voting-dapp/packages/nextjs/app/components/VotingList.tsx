"use client";

import { useReadContract } from "wagmi";
import { useState, useEffect } from "react";
import { votingContractABI, votingContractAddress } from "../contracts/votingContract";
import { VoteCard } from "./VoteCard";

export function VotingList() {
    const [activeSessions, setActiveSessions] = useState<number[]>([]);

    const { data: votingCount, isLoading } = useReadContract({
        address: votingContractAddress,
        abi: votingContractABI,
        functionName: "getVotingCount",
    });

    useEffect(() => {
        if (votingCount) {
            const count = Number(votingCount);
            const sessions = [];
            for (let i = 0; i < Math.min(count, 10); i++) {
                sessions.push(i);
            }
            setActiveSessions(sessions);
        }
    }, [votingCount]);

    return (
        <div className="card bg-base-100 shadow-lg">
            <div className="card-body">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                    <div>
                        <h2 className="card-title text-2xl">Active Voting Sessions</h2>
                        <p className="text-base-content/70">Participate in ongoing votes</p>
                    </div>

                    <div className="stats shadow">
                        <div className="stat">
                            <div className="stat-title">Total Sessions</div>
                            <div className="stat-value text-primary">
                                {isLoading ? "..." : votingCount?.toString() || "0"}
                            </div>
                            <div className="stat-desc">Available for voting</div>
                        </div>
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-12">
                        <span className="loading loading-spinner loading-lg text-primary mb-4"></span>
                        <p className="text-base-content/70">Loading voting sessions...</p>
                    </div>
                ) : activeSessions.length === 0 ? (
                    <div className="text-center py-12">
                        <div className="text-6xl mb-6 opacity-40">📭</div>
                        <h3 className="text-xl font-semibold mb-3">No Active Votes Found</h3>
                        <p className="text-base-content/70 mb-6">
                            There are no voting sessions available at the moment.
                            Create the first one to get started!
                        </p>
                        <div className="alert alert-info max-w-md mx-auto">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="stroke-info shrink-0 w-6 h-6">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            </svg>
                            <span>Create a new voting session to see it here</span>
                        </div>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {activeSessions.map((sessionId) => (
                                <VoteCard key={sessionId} sessionId={sessionId} />
                            ))}
                        </div>

                        <div className="flex justify-center mt-8">
                            <div className="join">
                                <button className="join-item btn btn-sm">«</button>
                                <button className="join-item btn btn-sm btn-active">1</button>
                                <button className="join-item btn btn-sm">2</button>
                                <button className="join-item btn btn-sm">3</button>
                                <button className="join-item btn btn-sm">»</button>
                            </div>
                        </div>
                    </>
                )}

                <div className="divider"></div>

                <div className="text-sm text-base-content/60">
                    <p><strong>Tip:</strong> Each wallet address can vote only once per session.</p>
                    <p>Voting sessions have a time limit set by the creator.</p>
                </div>
            </div>
        </div>
    );
}