"use client";
import { useState } from "react";
import { generateNpc, type Npc } from "@/core/generators/npc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
    User,
    Scroll,
    Sparkles,
    Heart,
    RefreshCw,
    MessageCircle,
} from "lucide-react";

export function NPCGenerator() {
    const [npc, setNPC] = useState<Npc | null>(null);

    const generateNPC = () => {
        setNPC(generateNpc());
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
                <Button onClick={generateNPC} className="flex items-center">
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Generate NPC
                </Button>
            </div>

            {npc && (
                <Card className="print:shadow-none">
                    <CardHeader>
                        <CardTitle className="text-2xl">{npc.name}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h3 className="font-medium flex items-center gap-2 text-lg">
                                    <User className="h-5 w-5" />
                                    Basic Information
                                </h3>
                                <Separator className="my-2" />
                                <div className="space-y-2">
                                    <div>
                                        <span className="font-semibold">
                                            Race:
                                        </span>{" "}
                                        {npc.race.name}
                                    </div>
                                    <div>
                                        <span className="font-semibold">
                                            Class:
                                        </span>{" "}
                                        {npc.class.name}
                                    </div>
                                    <div>
                                        <span className="font-semibold">
                                            Alignment:
                                        </span>{" "}
                                        {npc.alignment.name}
                                    </div>
                                    <div>
                                        <span className="font-semibold">
                                            Occupation:
                                        </span>{" "}
                                        {npc.occupation}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h3 className="font-medium flex items-center gap-2 text-lg">
                                    <Scroll className="h-5 w-5" />
                                    Description
                                </h3>
                                <Separator className="my-2" />
                                <div className="space-y-2">
                                    <div>
                                        <span className="font-semibold">
                                            Appearance:
                                        </span>{" "}
                                        {npc.appearance}
                                    </div>
                                    <div>
                                        <span className="font-semibold">
                                            Personality:
                                        </span>{" "}
                                        {npc.personality}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h3 className="font-medium flex items-center gap-2 text-lg">
                                    <Sparkles className="h-5 w-5" />
                                    Abilities
                                </h3>
                                <Separator className="my-2" />
                                <div>
                                    <span className="font-semibold">
                                        Skills:
                                    </span>
                                    <ul className="list-disc list-inside">
                                        {npc.class.skills.map(
                                            (skill, index) => (
                                                <li key={index}>{skill}</li>
                                            )
                                        )}
                                    </ul>
                                </div>
                                <div>
                                    <span className="font-semibold">
                                        Racial Traits:
                                    </span>
                                    <ul className="list-disc list-inside">
                                        {npc.race.traits.map((trait, index) => (
                                            <li key={index}>{trait}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>

                            <div>
                                <h3 className="font-medium flex items-center gap-2 text-lg">
                                    <Heart className="h-5 w-5" />
                                    Character
                                </h3>
                                <Separator className="my-2" />
                                <div className="space-y-2">
                                    <div>
                                        <span className="font-semibold">
                                            Trait:
                                        </span>{" "}
                                        {npc.trait}
                                    </div>
                                    <div>
                                        <span className="font-semibold">
                                            Quirk:
                                        </span>{" "}
                                        {npc.quirk}
                                    </div>
                                    <div>
                                        <span className="font-semibold">
                                            Goal:
                                        </span>{" "}
                                        {npc.goal}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div>
                            <h3 className="font-medium flex items-center gap-2 text-lg">
                                <MessageCircle className="h-5 w-5" />
                                Roleplaying Notes
                            </h3>
                            <Separator className="my-2" />
                            <div className="space-y-2">
                                <div>
                                    <span className="font-semibold">Race:</span>{" "}
                                    {npc.race.description}
                                </div>
                                <div>
                                    <span className="font-semibold">
                                        Class:
                                    </span>{" "}
                                    {npc.class.description}
                                </div>
                                <div>
                                    <span className="font-semibold">
                                        Alignment:
                                    </span>{" "}
                                    {npc.alignment.description}
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
