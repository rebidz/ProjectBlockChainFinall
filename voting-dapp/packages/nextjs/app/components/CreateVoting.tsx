"use client";

import { useState } from "react";
import { useWriteContract, useAccount } from "wagmi";
import { PlusIcon, XMarkIcon, CheckCircleIcon } from "@heroicons/react/24/outline";
import { votingContractABI, votingContractAddress } from "../contracts/votingContract";

export function CreateVoting() {
    const { address } = useAccount();
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [proposals, setProposals] = useState(["Option 1", "Option 2"]);
    const [duration, setDuration] = useState("60"); // minutes

    const {
        writeContract: createVoting,
        isPending: isLoading,
        isSuccess: isSuccess,
        reset: resetWrite
    } = useWriteContract();

    const addProposal = () => {
        if (proposals.length < 10) {
            setProposals([...proposals, `Option ${proposals.length + 1}`]);
        }
    };

    const removeProposal = (index: number) => {
        if (proposals.length > 2) {
            setProposals(proposals.filter((_, i) => i !== index));
        }
    };

    const updateProposal = (index: number, value: string) => {
        const newProposals = [...proposals];
        newProposals[index] = value;
        setProposals(newProposals);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const validProposals = proposals.filter(p => p.trim() !== "");

        if (validProposals.length < 2) {
            alert("Please add at least 2 voting options");
            return;
        }

        if (!title.trim()) {
            alert("Please enter a title");
            return;
        }

        if (!duration || Number(duration) < 1) {
            alert("Please enter a valid duration (at least 1 minute)");
            return;
        }

        resetWrite();

        createVoting({
            address: votingContractAddress,
            abi: votingContractABI,
            functionName: "createVoting",
            args: [
                title.trim(),
                description.trim(),
                validProposals,
                BigInt(duration)
            ],
        });
    };

    const handleReset = () => {
        setTitle("");
        setDescription("");
        setProposals(["Option 1", "Option 2"]);
        setDuration("60");
        resetWrite();
    };

    return (
        <div className="max-w-2xl mx-auto">
            <div className="card bg-base-100 shadow-xl">
                <div className="card-body">
                    <div className="text-center mb-8">
                        <h2 className="card-title text-3xl justify-center">Create New Voting Session</h2>
                        <p className="text-base-content/70 mt-2">
                            Create a decentralized voting session where each address can vote only once
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="form-control w-full">
                            <label className="label">
                                <span className="label-text font-semibold">Voting Title *</span>
                            </label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="input input-bordered w-full"
                                placeholder="e.g., 'Project Funding Decision'"
                                required
                                disabled={isLoading}
                            />
                        </div>

                        <div className="form-control w-full">
                            <label className="label">
                                <span className="label-text font-semibold">Description</span>
                                <span className="label-text-alt">Optional</span>
                            </label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="textarea textarea-bordered h-32"
                                placeholder="Describe what this voting is about..."
                                disabled={isLoading}
                            />
                        </div>

                        <div className="form-control w-full">
                            <div className="flex justify-between items-center mb-3">
                                <label className="label-text font-semibold">Voting Options * (min. 2)</label>
                                <button
                                    type="button"
                                    onClick={addProposal}
                                    className="btn btn-xs btn-outline"
                                    disabled={isLoading || proposals.length >= 10}
                                >
                                    <PlusIcon className="w-3 h-3 mr-1" />
                                    Add Option
                                </button>
                            </div>

                            <div className="space-y-3">
                                {proposals.map((proposal, index) => (
                                    <div key={index} className="flex gap-2 items-center">
                                        <div className="flex-1">
                                            <input
                                                type="text"
                                                value={proposal}
                                                onChange={(e) => updateProposal(index, e.target.value)}
                                                className="input input-bordered w-full"
                                                placeholder={`Option ${index + 1}`}
                                                disabled={isLoading}
                                                required
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => removeProposal(index)}
                                            disabled={proposals.length <= 2 || isLoading}
                                            className="btn btn-square btn-sm btn-error"
                                            title="Remove option"
                                        >
                                            <XMarkIcon className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                            <label className="label">
                                <span className="label-text-alt">Add at least 2 options for voting</span>
                            </label>
                        </div>

                        <div className="form-control w-full">
                            <label className="label">
                                <span className="label-text font-semibold">Voting Duration (minutes) *</span>
                            </label>
                            <input
                                type="number"
                                value={duration}
                                onChange={(e) => setDuration(e.target.value)}
                                min="1"
                                max="10080"
                                className="input input-bordered w-full"
                                required
                                disabled={isLoading}
                            />
                            <label className="label">
                <span className="label-text-alt">
                  Voting will automatically end after this duration (max 1 week)
                </span>
                            </label>
                        </div>

                        <div className="alert bg-base-200">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="stroke-info shrink-0 w-6 h-6">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            </svg>
                            <div>
                                <h3 className="font-bold">Creator Information</h3>
                                <div className="text-xs">
                                    Created by: <span className="font-mono text-primary">{address?.slice(0, 8)}...{address?.slice(-6)}</span>
                                </div>
                                <div className="text-xs mt-1">
                                    As the creator, you can end voting early if needed
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <button
                                type="button"
                                onClick={handleReset}
                                className="btn btn-outline flex-1"
                                disabled={isLoading}
                            >
                                Reset Form
                            </button>

                            <button
                                type="submit"
                                disabled={isLoading || !title || proposals.filter(p => p.trim() !== "").length < 2}
                                className="btn btn-primary flex-1"
                            >
                                {isLoading ? (
                                    <>
                                        <span className="loading loading-spinner loading-sm"></span>
                                        Creating Session...
                                    </>
                                ) : isSuccess ? (
                                    <>
                                        <CheckCircleIcon className="w-5 h-5 mr-2" />
                                        Voting Created!
                                    </>
                                ) : (
                                    "Create Voting Session"
                                )}
                            </button>
                        </div>
                    </form>

                    {isSuccess && (
                        <div className="alert alert-success mt-6 animate-pulse">
                            <CheckCircleIcon className="w-6 h-6" />
                            <div>
                                <h3 className="font-bold">Voting Session Created Successfully!</h3>
                                <div className="text-xs">
                                    The voting session is now live. Participants can vote using their wallet addresses.
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="divider"></div>
                    <div className="text-sm text-base-content/70">
                        <h4 className="font-semibold mb-2">How it works:</h4>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Each wallet address can vote only once per session</li>
                            <li>Voting ends automatically after the duration expires</li>
                            <li>You can end voting early as the creator</li>
                            <li>Results are visible to all participants</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}