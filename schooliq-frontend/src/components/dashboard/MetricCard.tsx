"use client";

import React from "react";
import { AnimatedWaveCard, AnimatedWaveCardProps } from "./AnimatedWaveCard";

export type MetricCardProps = AnimatedWaveCardProps;

export const MetricCard: React.FC<MetricCardProps> = (props) => {
  return <AnimatedWaveCard {...props} />;
};

