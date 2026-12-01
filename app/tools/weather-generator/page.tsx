'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Cloud, Sun, CloudRain, CloudSnow, CloudLightning, Wind } from 'lucide-react'
import React from 'react'

import {
    CLIMATES as climates,
    SEASONS as seasons,
    generateWeather as rollWeather,
    type Climate,
    type Season,
    type WeatherKind,
} from '@/core/generators/weather'

const weatherTypes: Record<WeatherKind, { icon: typeof Sun; label: string }> = {
    clear: { icon: Sun, label: 'Clear' },
    cloudy: { icon: Cloud, label: 'Cloudy' },
    rainy: { icon: CloudRain, label: 'Rainy' },
    stormy: { icon: CloudLightning, label: 'Stormy' },
    snowy: { icon: CloudSnow, label: 'Snowy' },
    windy: { icon: Wind, label: 'Windy' },
}

export default function WeatherGenerator() {
    const [climate, setClimate] = useState<Climate>('temperate')
    const [season, setSeason] = useState<Season>('spring')
    const [weather, setWeather] = useState<WeatherKind | null>(null)
    const [temperature, setTemperature] = useState<number | null>(null)

    const generateWeather = () => {
        const result = rollWeather(climate, season)
        setWeather(result.kind)
        setTemperature(result.temperature)
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-6">Weather Generator</h1>

            <Card className="mb-6">
                <CardHeader>
                    <CardTitle>Settings</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-6">
                        <div>
                            <Label className="text-base">Climate</Label>
                            <RadioGroup defaultValue="temperate" onValueChange={(value) => setClimate(value as Climate)} className="flex flex-col space-y-1 mt-2">
                                {climates.map((c) => (
                                    <div key={c} className="flex items-center space-x-2">
                                        <RadioGroupItem value={c} id={`climate-${c}`} />
                                        <Label htmlFor={`climate-${c}`}>{c.charAt(0).toUpperCase() + c.slice(1)}</Label>
                                    </div>
                                ))}
                            </RadioGroup>
                        </div>
                        <div>
                            <Label className="text-base">Season</Label>
                            <RadioGroup defaultValue="spring" onValueChange={(value) => setSeason(value as Season)} className="flex flex-col space-y-1 mt-2">
                                {seasons.map((s) => (
                                    <div key={s} className="flex items-center space-x-2">
                                        <RadioGroupItem value={s} id={`season-${s}`} />
                                        <Label htmlFor={`season-${s}`}>{s.charAt(0).toUpperCase() + s.slice(1)}</Label>
                                    </div>
                                ))}
                            </RadioGroup>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Button onClick={generateWeather} className="w-full mb-6">Generate Weather</Button>

            {weather && temperature !== null && (
                <Card>
                    <CardHeader>
                        <CardTitle>Generated Weather</CardTitle>
                    </CardHeader>
                    <CardContent className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            {React.createElement(weatherTypes[weather].icon, { size: 48 })}
                            <div>
                                <p className="text-2xl font-bold">{weatherTypes[weather].label}</p>
                                <p className="text-muted-foreground">{temperature}°C</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}

