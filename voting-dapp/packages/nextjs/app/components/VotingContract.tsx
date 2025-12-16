"use client";

import { useReadContract, useWriteContract, useAccount } from "wagmi";
import { useState } from "react";
import { ArrowPathIcon } from "@heroicons/react/24/outline";
import { votingContractABI, votingContractAddress } from "../contracts/votingContract";

export function VotingContract() {
    const { address } = useAccount();
    const [sessionId, setSessionId] = useState<string>("0");
    const [refreshKey, setRefreshKey] = useState(0);

    const {
        data: votingCount,
        refetch: refetchCount,
        isLoading: isLoadingCount
    } = useReadContract({
        address: votingContractAddress,
        abi: votingContractABI,
        functionName: "getVotingCount",
    });

    const {
        data: votingInfo,
        refetch: refetchInfo,
        isLoading: isLoadingInfo
    } = useReadContract({
        address: votingContractAddress,
        abi: votingContractABI,
        functionName: "getVotingInfo",
        args: [BigInt(sessionId || "0")],
        query: {
            enabled: sessionId !== "",
        },
    });

    const { data: hasVoted } = useReadContract({
        address: votingContractAddress,
        abi: votingContractABI,
        functionName: "hasUserVoted",
        args: [BigInt(sessionId || "0"), address!],
        query: {
            enabled: !!address && sessionId !== "",
        },
    });

    const {
        writeContract: endVoting,
        isPending: isEnding,
        isSuccess: isEndSuccess
    } = useWriteContract();

    const handleEndVoting = () => {
        if (sessionId) {
            endVoting({
                address: votingContractAddress,
                abi: votingContractABI,
                functionName: "endVoting",
                args: [BigInt(sessionId)],
            });
        }
    };

    const handleRefresh = () => {
        refetchCount();
        refetchInfo();
        setRefreshKey(prev => prev + 1);
    };

    return (
        <div className="card bg-base-100 shadow-lg">
            <div className="card-body">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="card-title">Contract Debug</h2>
                    <button
                        onClick={handleRefresh}
                        className="btn btn-circle btn-sm"
                        disabled={isLoadingCount || isLoadingInfo}
                    >
                        <ArrowPathIcon className={`w-4 h-4 ${isLoadingCount || isLoadingInfo ? 'animate-spin' : ''}`} />
                    </button>
                </div>

                <div className="stats shadow mb-6">
                    <div className="stat">
                        <div className="stat-title">Total Sessions</div>
                        <div className="stat-value text-primary">
                            {isLoadingCount ? "..." : votingCount?.toString() || "0"}
                        </div>
                    </div>
                </div>

                <div className="form-control w-full mb-4">
                    <label className="label">
                        <span className="label-text">View Session ID</span>
                    </label>
                    <input
                        type="number"
                        value={sessionId}
                        onChange={(e) => setSessionId(e.target.value)}
                        className="input input-bordered w-full"
                        min="0"
                        placeholder="Enter session ID"
                    />
                </div>

                {sessionId !== "" && (
                    <div className="collapse collapse-plus bg-base-200 mb-4">
                        <input type="checkbox" />
                        <div className="collapse-title font-medium">
                            Session #{sessionId} Details
                        </div>
                        <div className="collapse-content">
                            {isLoadingInfo ? (
                                <div className="flex justify-center py-4">
                                    <span className="loading loading-spinner loading-md"></span>
                                </div>
                            ) : votingInfo ? (
                                <div className="space-y-3">
                                    <div>
                                        <span className="font-semibold">Title:</span>
                                        <p className="text-sm mt-1">{votingInfo[0]}</p>
                                    </div>
                                    <div>
                                        <span className="font-semibold">Description:</span>
                                        <p className="text-sm mt-1">{votingInfo[1]}</p>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="font-semibold">Status:</span>
                                        <span className={`badge ${votingInfo[2] ? 'badge-success' : 'badge-error'}`}>
                      {votingInfo[2] ? 'Active' : 'Ended'}
                    </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="font-semibold">Creator:</span>
                                        <span className="font-mono text-xs">
                      {votingInfo[3]?.slice(0, 6)}...{votingInfo[3]?.slice(-4)}
                    </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="font-semibold">Your Vote:</span>
                                        <span className={`badge ${hasVoted ? 'badge-info' : 'badge-warning'}`}>
                      {hasVoted ? 'Voted' : 'Not Voted'}
                    </span>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-error">Session not found</p>
                            )}
                        </div>
                    </div>
                )}

                {votingInfo?.[2] && (
                    <button
                        onClick={handleEndVoting}
                        disabled={isEnding || !votingInfo[2]}
                        className={`btn w-full ${isEnding ? 'btn-disabled' : 'btn-error'}`}
                    >
                        {isEnding ? (
                            <>
                                <span className="loading loading-spinner loading-sm"></span>
                                Ending...
                            </>
                        ) : isEndSuccess ? (
                            'Voting Ended'
                        ) : (
                            'End Voting Session'
                        )}
                    </button>
                )}

                <div className="divider"></div>

                <div className="text-xs text-base-content/60">
                    <p>Contract Address: <span className="font-mono">{votingContractAddress.slice(0, 10)}...</span></p>
                    <p>Key: {refreshKey}</p>
                </div>
            </div>
        </div>
    );
}