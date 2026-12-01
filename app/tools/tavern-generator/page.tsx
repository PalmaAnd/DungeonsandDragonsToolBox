"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Beer,
    Users,
    Utensils,
    Music,
    Volume2,
    User,
    MapPin,
    Star,
    ChevronDown,
    ChevronUp,
} from "lucide-react";
import { generateTavern, type Tavern } from "@/core/generators/tavern";

export default function TavernGenerator() {
    const [tavern, setTavern] = useState<Tavern | null>(null);

    const [savedTaverns, setSavedTaverns] = useState<Tavern[]>([]);

    const [expandedTaverns, setExpandedTaverns] = useState<Set<number>>(
        new Set()
    );

    useEffect(() => {
        // Read localStorage only after mount to avoid an SSR hydration
        // mismatch (localStorage isn't available during server render).
        const storedTaverns = localStorage.getItem("savedTaverns");
        if (storedTaverns) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setSavedTaverns(JSON.parse(storedTaverns));
        }
    }, []);

    const handleGenerate = () => {
        setTavern(generateTavern());
    };

    const saveTavern = () => {
        if (tavern) {
            const updatedTaverns = [...savedTaverns, tavern];
            setSavedTaverns(updatedTaverns);
            localStorage.setItem(
                "savedTaverns",
                JSON.stringify(updatedTaverns)
            );
        }
    };

    const toggleExpand = (index: number) => {
        setExpandedTaverns((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(index)) {
                newSet.delete(index);
            } else {
                newSet.add(index);
            }
            return newSet;
        });
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-6">Tavern Generator</h1>

            <Button onClick={handleGenerate} className="w-full mb-6">
                Generate Tavern
            </Button>

            {tavern && (
                <Card>
                    <CardHeader>
                        <CardTitle>{tavern.name}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center space-x-2">
                            <User className="h-5 w-5" />
                            <span>Owner: {tavern.owner}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <MapPin className="h-5 w-5" />
                            <span>{tavern.location}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Beer className="h-5 w-5" />
                            <span>{tavern.type}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Volume2 className="h-5 w-5" />
                            <span>{tavern.atmosphere} atmosphere</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Utensils className="h-5 w-5" />
                            <span>Specialty: {tavern.specialty}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Music className="h-5 w-5" />
                            <span>Entertainment: {tavern.entertainment}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Users className="h-5 w-5" />
                            <span>Current patrons: {tavern.patronCount}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Star className="h-5 w-5" />
                            <span>Reputation: {tavern.reputation}</span>
                        </div>
                    </CardContent>
                </Card>
            )}

            {tavern && (
                <Button onClick={saveTavern} className="w-full mt-4">
                    Save Tavern
                </Button>
            )}

            {savedTaverns.length > 0 && (
                <div className="mt-8">
                    <h2 className="text-2xl font-bold mb-4">Saved Taverns</h2>
                    {savedTaverns.map((savedTavern, index) => (
                        <Card key={index} className="mb-4">
                            <CardHeader
                                className="cursor-pointer flex justify-between items-center"
                                onClick={() => toggleExpand(index)}
                            >
                                <CardTitle>{savedTavern.name}</CardTitle>
                                {expandedTaverns.has(index) ? (
                                    <ChevronUp className="h-5 w-5" />
                                ) : (
                                    <ChevronDown className="h-5 w-5" />
                                )}
                            </CardHeader>
                            {expandedTaverns.has(index) && (
                                <CardContent className="space-y-4">
                                    <div className="flex items-center space-x-2">
                                        <User className="h-5 w-5" />
                                        <span>Owner: {savedTavern.owner}</span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <MapPin className="h-5 w-5" />
                                        <span>{savedTavern.location}</span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Beer className="h-5 w-5" />
                                        <span>{savedTavern.type}</span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Volume2 className="h-5 w-5" />
                                        <span>
                                            {savedTavern.atmosphere} atmosphere
                                        </span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Utensils className="h-5 w-5" />
                                        <span>
                                            Specialty: {savedTavern.specialty}
                                        </span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Music className="h-5 w-5" />
                                        <span>
                                            Entertainment:{" "}
                                            {savedTavern.entertainment}
                                        </span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Users className="h-5 w-5" />
                                        <span>
                                            Current patrons:{" "}
                                            {savedTavern.patronCount}
                                        </span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Star className="h-5 w-5" />
                                        <span>
                                            Reputation: {savedTavern.reputation}
                                        </span>
                                    </div>
                                </CardContent>
                            )}
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
