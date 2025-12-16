"use client";

import { useReadContract, useWriteContract, useAccount } from "wagmi";
import { useState } from "react";
import { CheckCircleIcon, XCircleIcon } from "@heroicons/react/24/outline";
import { votingContractABI, votingContractAddress } from "../contracts/votingContract";

export function VoteCard({ sessionId }: { sessionId: number }) {
    const { address } = useAccount();
    const [selectedProposal, setSelectedProposal] = useState<number | null>(null);
    const [showResults, setShowResults] = useState(false);

    const {
        data: votingInfo,
        isLoading: isLoadingInfo,
        refetch: refetchInfo
    } = useReadContract({
        address: votingContractAddress,
        abi: votingContractABI,
        functionName: "getVotingInfo",
        args: [BigInt(sessionId)],
    });

    const {
        data: hasVoted,
        refetch: refetchVoted
    } = useReadContract({
        address: votingContractAddress,
        abi: votingContractABI,
        functionName: "hasUserVoted",
        args: [BigInt(sessionId), address!],
        query: {
            enabled: !!address,
        },
    });

    const proposalCount = votingInfo?.[5]; // proposalCount is at index 5

    const {
        writeContract: vote,
        isPending: isVoting,
        isSuccess: isVoteSuccess
    } = useWriteContract();

    const { data: results, refetch: refetchResults } = useReadContract({
        address: votingContractAddress,
        abi: votingContractABI,
        functionName: "getResults",
        args: [BigInt(sessionId)],
        query: {
            enabled: showResults && !!proposalCount,
        },
    });

    const handleVote = () => {
        if (selectedProposal !== null && address) {
            vote({
                address: votingContractAddress,
                abi: votingContractABI,
                functionName: "vote",
                args: [BigInt(sessionId), BigInt(selectedProposal)],
            });
        }
    };

    const handleRefresh = () => {
        refetchInfo();
        refetchVoted();
        if (showResults) {
            refetchResults();
        }
    };

    if (isLoadingInfo) {
        return (
            <div className="card bg-base-100 shadow-md">
                <div className="card-body items-center justify-center py-8">
                    <span className="loading loading-spinner loading-md text-primary"></span>
                    <p className="text-sm mt-2">Loading session...</p>
                </div>
            </div>
        );
    }

    if (!votingInfo) {
        return (
            <div className="card bg-base-100 shadow-md">
                <div className="card-body">
                    <div className="flex items-center gap-2 text-error">
                        <XCircleIcon className="w-5 h-5" />
                        <span>Session #{sessionId} not found</span>
                    </div>
                </div>
            </div>
        );
    }

    const [title, description, isActive, creator, endTime, proposalsCount] = votingInfo;
    const isExpired = endTime ? Date.now() > Number(endTime) * 1000 : true;

    return (
        <div className="card bg-base-100 shadow-md hover:shadow-lg transition-shadow duration-300">
            <div className="card-body">
                <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                        <h3 className="card-title text-lg font-bold truncate" title={title}>
                            {title || `Voting Session #${sessionId}`}
                        </h3>
                        <p className="text-sm text-base-content/70 line-clamp-2" title={description}>
                            {description || "No description provided"}
                        </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
            <span className={`badge ${isActive && !isExpired ? 'badge-success' : 'badge-error'}`}>
              {isActive && !isExpired ? 'Active' : 'Ended'}
            </span>
                        <button
                            onClick={handleRefresh}
                            className="btn btn-circle btn-xs"
                            title="Refresh"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                    <div>
                        <span className="font-semibold">ID:</span>
                        <span className="ml-2 font-mono">#{sessionId}</span>
                    </div>
                    <div>
                        <span className="font-semibold">Options:</span>
                        <span className="ml-2">{Number(proposalsCount) || 0}</span>
                    </div>
                    <div>
                        <span className="font-semibold">Creator:</span>
                        <span className="ml-2 font-mono truncate block" title={creator}>
              {creator?.slice(0, 6)}...{creator?.slice(-4)}
            </span>
                    </div>
                    <div>
                        <span className="font-semibold">Ends:</span>
                        <span className="ml-2">
              {isExpired ? 'Expired' : (endTime ? new Date(Number(endTime) * 1000).toLocaleDateString() : 'Unknown')}
            </span>
                    </div>
                </div>

                {isActive && !isExpired && !hasVoted && address ? (
                    <>
                        <div className="form-control mb-4">
                            <label className="label">
                                <span className="label-text">Select your vote</span>
                                <span className="label-text-alt">{proposalsCount ? `1-${proposalsCount}` : ''}</span>
                            </label>

                            <div className="flex flex-wrap gap-2">
                                {Array.from({ length: Number(proposalsCount) || 0 }).map((_, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setSelectedProposal(index)}
                                        className={`btn btn-sm ${selectedProposal === index ? 'btn-primary' : 'btn-outline'}`}
                                        disabled={isVoting}
                                    >
                                        Option {index + 1}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button
                            onClick={handleVote}
                            disabled={selectedProposal === null || isVoting || !address}
                            className={`btn w-full ${isVoting ? 'btn-disabled' : 'btn-primary'}`}
                        >
                            {isVoting ? (
                                <>
                                    <span className="loading loading-spinner loading-sm"></span>
                                    Voting...
                                </>
                            ) : isVoteSuccess ? (
                                <>
                                    <CheckCircleIcon className="w-5 h-5 mr-2" />
                                    Vote Submitted!
                                </>
                            ) : (
                                `Vote for Option ${(selectedProposal ?? 0) + 1}`
                            )}
                        </button>
                    </>
                ) : hasVoted ? (
                    <div className="alert alert-success mb-4">
                        <CheckCircleIcon className="w-5 h-5" />
                        <span>You have already voted in this session</span>
                    </div>
                ) : !address ? (
                    <div className="alert alert-warning mb-4">
                        <span>Connect wallet to vote</span>
                    </div>
                ) : null}

                {(hasVoted || !isActive || isExpired) && (
                    <div className="mt-4">
                        <button
                            onClick={() => setShowResults(!showResults)}
                            className="btn btn-outline btn-sm w-full"
                        >
                            {showResults ? 'Hide Results' : 'View Results'}
                        </button>

                        {showResults && results && (
                            <div className="mt-4 space-y-2">
                                <h4 className="font-semibold">Results:</h4>
                                {results.map((votes, index) => (
                                    <div key={index} className="flex items-center gap-2">
                                        <div className="flex-1">
                                            <div className="flex justify-between mb-1">
                                                <span>Option {index + 1}</span>
                                                <span className="font-semibold">{votes.toString()} votes</span>
                                            </div>
                                            <progress
                                                className="progress progress-primary w-full"
                                                value={votes.toString()}
                                                max={Math.max(...results.map(r => Number(r))) || 1}
                                            ></progress>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                <div className="mt-4 pt-4 border-t border-base-300">
                    <div className="flex justify-between text-xs text-base-content/60">
                        <span>Session ID: {sessionId}</span>
                        <span>
              {isActive ? 'Active' : 'Ended'} • {proposalsCount?.toString()} options
            </span>
                    </div>
                </div>
            </div>
        </div>
    );
}