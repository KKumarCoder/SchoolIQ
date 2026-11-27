"use client";

import React, { useEffect, useRef } from "react";

type SvgIconProps = {
  className?: string;
};

/** 1. Humanoid Robot Bust */
const RobotHumanoidIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="32" y1="6" x2="32" y2="13" />
    <circle cx="32" cy="5" r="2.2" />
    <rect x="19" y="13" width="26" height="20" rx="7" />
    <circle cx="27" cy="22" r="2.2" />
    <circle cx="37" cy="22" r="2.2" />
    <path d="M27 28 Q32 31 37 28" />
    <path d="M16 20 V26 M48 20 V26" />
    <path d="M18 37 H46 L49 54 H15 Z" />
    <rect x="25" y="42" width="14" height="7" rx="2" />
  </svg>
);

/** 2. Articulated Robotic Arm */
const RoboticArmIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="10" y="50" width="24" height="6" rx="2" />
    <path d="M16 50 L20 34 L34 18 L47 26" />
    <circle cx="20" cy="34" r="3.5" />
    <circle cx="34" cy="18" r="4" />
    <circle cx="47" cy="26" r="3" />
    <path d="M49 29 L55 34 L52 39" />
    <path d="M50 25 L57 25 L57 31" />
  </svg>
);

/** 3. Quadcopter Drone */
const DroneQuadIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="23" y="25" width="18" height="12" rx="4" />
    <circle cx="32" cy="31" r="2.8" />
    <path d="M14 17 L24 26 M50 17 L40 26 M14 47 L24 36 M50 47 L40 36" />
    <circle cx="14" cy="17" r="6" />
    <circle cx="50" cy="17" r="6" />
    <circle cx="14" cy="47" r="6" />
    <circle cx="50" cy="47" r="6" />
  </svg>
);

/** 4. Bionic Robotic Hand */
const BionicHandIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M22 30 V13 C22 10.5 26 10.5 26 13 V27" />
    <path d="M28 27 V10 C28 7.5 32 7.5 32 10 V27" />
    <path d="M34 27 V12 C34 9.5 38 9.5 38 12 V28" />
    <path d="M40 29 V17 C40 14.5 44 14.5 44 17 V35 C44 42 39 48 32 48 H26 C21 48 18 44 16 39 L12 31 C10.5 28 14 26 16 28.5 L22 35" />
    <rect x="23" y="48" width="16" height="8" rx="2" />
    <circle cx="31" cy="38" r="3" />
  </svg>
);

/** 5. AI Neural Brain Circuit */
const NeuralBrainIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M32 14 C23 14 17 20 17 27 C14 29 13 35 16 39 C15 44 19 49 25 49 H31 V14 Z" />
    <path d="M32 14 C41 14 47 20 47 27 C50 29 51 35 48 39 C49 44 45 49 39 49 H33 V14 Z" />
    <circle cx="24" cy="26" r="2" />
    <circle cx="23" cy="38" r="2" />
    <circle cx="40" cy="26" r="2" />
    <circle cx="41" cy="38" r="2" />
    <path d="M26 26 H31 M25 38 H31 M33 26 H38 M33 38 H39" />
  </svg>
);

/** 6. AI Microchip Processor */
const MicrochipAiIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="17" y="17" width="30" height="30" rx="4" />
    <rect x="24" y="24" width="16" height="16" rx="2" />
    <path d="M24 10 V17 M32 10 V17 M40 10 V17 M24 47 V54 M32 47 V54 M40 47 V54" />
    <path d="M10 24 H17 M10 32 H17 M10 40 H17 M47 24 H54 M47 32 H54 M47 40 H54" />
    <circle cx="32" cy="32" r="3" />
  </svg>
);

/** 7. Tracked Wheeled Rover Bot */
const RoverBotIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="12" y="42" width="40" height="11" rx="5.5" />
    <circle cx="19" cy="47.5" r="2.5" />
    <circle cx="32" cy="47.5" r="2.5" />
    <circle cx="45" cy="47.5" r="2.5" />
    <path d="M20 42 L24 27 H42 L46 42" />
    <rect x="26" y="13" width="14" height="10" rx="3" />
    <circle cx="33" cy="18" r="2" />
    <line x1="33" y1="23" x2="33" y2="27" />
    <line x1="20" y1="22" x2="26" y2="18" />
  </svg>
);

/** 8. Quadruped Robot Dog */
const RobotDogIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="16" y="22" width="32" height="12" rx="4" />
    <rect x="44" y="18" width="10" height="10" rx="3" />
    <circle cx="49" cy="23" r="1.5" />
    <path d="M21 34 L16 45 L19 54" />
    <path d="M27 34 L25 45 L28 54" />
    <path d="M39 34 L36 45 L39 54" />
    <path d="M45 34 L48 45 L45 54" />
    <line x1="11" y1="24" x2="16" y2="27" />
  </svg>
);

/** 9. Overhead Gantry Claw Gripper */
const ClawGripperIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="12" y1="10" x2="52" y2="10" />
    <rect x="26" y="10" width="12" height="12" rx="2" />
    <circle cx="32" cy="27" r="4.5" />
    <path d="M28 29 L17 40 L22 52 L27 50" />
    <path d="M36 29 L47 40 L42 52 L37 50" />
  </svg>
);

/** 10. 3D Printer / Lab Fabricator */
const Printer3dIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="11" y="11" width="42" height="42" rx="4" />
    <line x1="11" y1="22" x2="53" y2="22" />
    <rect x="27" y="18" width="10" height="9" rx="2" />
    <path d="M32 27 L32 33" />
    <rect x="21" y="40" width="22" height="7" rx="1.5" />
    <path d="M26 40 L32 34 L38 40" />
  </svg>
);

/** 11. Mechatronics Gear */
const GearWrenchIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M32 10 L36 10 L37.5 15.5 C39.5 16 41.3 16.8 43 17.8 L47.8 14.8 L50.6 17.6 L47.6 22.4 C48.6 24.1 49.4 25.9 49.9 27.9 L55 29.4 L55 33.4 L49.9 34.9 C49.4 36.9 48.6 38.7 47.6 40.4 L50.6 45.2 L47.8 48 L43 45 C41.3 46 39.5 46.8 37.5 47.3 L36 53 L32 53 L30.5 47.3 C28.5 46.8 26.7 46 25 45 L20.2 48 L17.4 45.2 L20.4 40.4 C19.4 38.7 18.6 36.9 18.1 34.9 L13 33.4 L13 29.4 L18.1 27.9 C18.6 25.9 19.4 24.1 20.4 22.4 L17.4 17.6 L20.2 14.8 L25 17.8 C26.7 16.8 28.5 16 30.5 15.5 Z" />
    <circle cx="34" cy="31.5" r="8" />
    <circle cx="34" cy="31.5" r="3" />
  </svg>
);

/** 12. Cybernetic Vision Sensor Eye */
const CyberEyeIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M8 32 C15 20 24 16 32 16 C40 16 49 20 56 32 C49 44 40 48 32 48 C24 48 15 44 8 32 Z" />
    <circle cx="32" cy="32" r="9" />
    <circle cx="32" cy="32" r="3.5" />
    <path d="M41 28 H50 M41 36 H50 M14 28 H23" />
  </svg>
);

/** 13. Floating Pod Bot */
const FloatingPodBotIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="20" y="13" width="24" height="16" rx="8" />
    <rect x="24" y="17" width="16" height="8" rx="4" />
    <circle cx="28.5" cy="21" r="1.4" />
    <circle cx="35.5" cy="21" r="1.4" />
    <path d="M16 17 V23 M48 17 V23" />
    <path d="M21 33 H43 C43 46 38 54 32 54 C26 54 21 46 21 33 Z" />
    <path d="M18 35 L13 46 M46 35 L51 46" />
  </svg>
);

/** 14. Autonomous AGV Sensor Car */
const SmartAgvCarIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M21 15 C27 10 37 10 43 15" />
    <path d="M25 20 C29 17 35 17 39 20" />
    <path d="M18 34 L22 25 H42 L46 34" />
    <rect x="14" y="34" width="36" height="13" rx="4" />
    <circle cx="22" cy="40" r="2.2" />
    <circle cx="42" cy="40" r="2.2" />
    <path d="M18 47 V52 H24 V47 M40 47 V52 H46 V47" />
  </svg>
);

/** 15. Cyborg Head Profile */
const CyborgProfileIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M22 52 V44 C17 40 15 34 15 28 C15 17 24 10 34 10 C42 10 48 16 49 23 L53 29 L49 32 V39 C49 42 46 44 42 44 H38 V52" />
    <rect x="24" y="19" width="12" height="12" rx="2" />
    <circle cx="30" cy="25" r="2" />
    <path d="M21 25 H24 M36 25 H41 M30 15 V19" />
  </svg>
);

/** 16. Automated Conveyor Belt + Pick Arm */
const ConveyorArmIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="10" y="44" width="44" height="9" rx="4.5" />
    <circle cx="17" cy="48.5" r="1.8" />
    <circle cx="32" cy="48.5" r="1.8" />
    <circle cx="47" cy="48.5" r="1.8" />
    <rect x="24" y="34" width="12" height="10" rx="1.5" />
    <path d="M18 11 L26 20 L38 15 L44 24" />
    <circle cx="26" cy="20" r="2.5" />
    <path d="M41 25 L44 30 M47 25 L44 30" />
  </svg>
);

/** 17. Delivery Cargo Drone */
const DeliveryDroneIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M11 19 H27 M37 19 H53" />
    <line x1="18" y1="19" x2="26" y2="27" />
    <line x1="46" y1="19" x2="38" y2="27" />
    <rect x="24" y="25" width="16" height="8" rx="3" />
    <rect x="23" y="36" width="18" height="15" rx="2" />
    <path d="M29 36 V42 H35 V36" />
  </svg>
);

/** 18. Cloud AI Bot */
const CloudBotIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M19 37 H46 C51 37 54 33 54 28 C54 23 50 20 45 20 C43 14 37 11 31 12 C25 13 21 17 20 22 C15 22 11 26 11 30 C11 34 15 37 19 37 Z" />
    <rect x="25" y="24" width="14" height="10" rx="2" />
    <circle cx="29" cy="29" r="1.2" />
    <circle cx="35" cy="29" r="1.2" />
    <path d="M32 37 V47 M22 47 H42 M22 47 V52 M32 47 V52 M42 47 V52" />
  </svg>
);

/** 19. Gear Head Innovation Bot */
const GearBotIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="32" cy="31" r="17" strokeDasharray="6 4" />
    <rect x="23" y="23" width="18" height="16" rx="4" />
    <circle cx="28.5" cy="29" r="1.8" />
    <circle cx="35.5" cy="29" r="1.8" />
    <path d="M28 34 H36" />
    <line x1="32" y1="14" x2="32" y2="23" />
  </svg>
);

/** 20. Exploration Rover with Flag */
const MarsRoverIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M14 42 L18 28 H44 L51 42 Z" />
    <circle cx="20" cy="48" r="4.5" />
    <circle cx="33" cy="48" r="4.5" />
    <circle cx="46" cy="48" r="4.5" />
    <path d="M36 28 V14 L47 18 L36 22" />
    <rect x="21" y="20" width="9" height="8" rx="1.5" />
  </svg>
);

/** 21. RPA Software Automation Screen */
const RpaScreenIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="10" y="13" width="44" height="31" rx="4" />
    <line x1="25" y1="51" x2="39" y2="51" />
    <line x1="32" y1="44" x2="32" y2="51" />
    <path d="M24 24 L18 29 L24 34 M40 24 L46 29 L40 34 M34 22 L30 36" />
  </svg>
);

/** 22. Smiling Box Companion Robot */
const BoxCompanionBotIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="18" y="12" width="28" height="17" rx="4" />
    <circle cx="26" cy="20" r="2" />
    <circle cx="38" cy="20" r="2" />
    <path d="M27 25 Q32 27 37 25" />
    <rect x="20" y="33" width="24" height="16" rx="3" />
    <path d="M12 37 H20 M44 37 H52 M26 49 V55 M38 49 V55" />
    <circle cx="32" cy="41" r="3" />
  </svg>
);

/** 23. Waiter / Tray Assistant Robot */
const TrayServiceBotIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="21" y="11" width="22" height="15" rx="7" />
    <circle cx="28" cy="18" r="1.8" />
    <circle cx="36" cy="18" r="1.8" />
    <path d="M18 32 H46 M17 44 H47" />
    <path d="M23 26 L19 52 H45 L41 26" />
    <rect x="26" y="27" width="12" height="5" rx="1" />
  </svg>
);

/** 24. Smart Coding Arm + Laptop */
const ArmCodingIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="16" y="35" width="32" height="16" rx="2" />
    <line x1="11" y1="53" x2="53" y2="53" />
    <path d="M18 35 V18 L34 12 L42 22" />
    <circle cx="34" cy="12" r="2.8" />
    <path d="M26 41 L23 44 L26 47 M38 41 L41 44 L38 47" />
  </svg>
);

/** 25. GPS Navigation Robot Map */
const NavMapBotIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 48 L24 38 L40 45 L52 36 V50 L40 56 L24 50 L12 56 Z" />
    <path d="M32 34 C32 34 42 25 42 18 C42 12.5 37.5 8 32 8 C26.5 8 22 12.5 22 18 C22 25 32 34 32 34 Z" />
    <circle cx="32" cy="18" r="3.5" />
  </svg>
);

/** 26. Robotic Aquatic Fish */
const RoboFishIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 32 C19 20 35 18 46 28 L55 21 V43 L46 36 C35 46 19 44 12 32 Z" />
    <circle cx="22" cy="30" r="2.2" />
    <line x1="30" y1="22" x2="30" y2="42" />
    <line x1="39" y1="23" x2="39" y2="41" />
  </svg>
);

/** 27. Dual-Arm Robotic Station */
const DualArmStationIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="21" y="47" width="22" height="7" rx="2" />
    <line x1="32" y1="15" x2="32" y2="47" />
    <line x1="16" y1="22" x2="48" y2="22" />
    <path d="M16 22 V33 L12 38 M16 33 L20 38" />
    <path d="M48 22 V33 L44 38 M48 33 L52 38" />
  </svg>
);

/** 28. Touch Bionic Finger Tap */
const BionicTapIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="32" cy="14" r="7" />
    <path d="M29 31 V15 C29 13 35 13 35 15 V33 L42 35 V47 H22 V35 Z" />
    <rect x="24" y="47" width="16" height="8" rx="2" />
  </svg>
);

/** 29. Industrial Welding Arm */
const WeldingArmIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="33" y="48" width="20" height="6" rx="2" />
    <path d="M43 48 V31 L27 25 L16 32" />
    <circle cx="43" cy="31" r="3" />
    <path d="M11 35 L16 32 M10 29 L14 31 M13 39 L16 35" />
  </svg>
);

/** 30. Smart Sensor Hub Switch */
const SensorGridIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="13" y="13" width="38" height="38" rx="6" />
    <circle cx="24" cy="24" r="3.5" />
    <circle cx="40" cy="24" r="3.5" />
    <circle cx="24" cy="40" r="3.5" />
    <circle cx="40" cy="40" r="3.5" />
    <circle cx="32" cy="32" r="4" />
  </svg>
);

/** 31. Smart Robotic Exoskeleton */
const ExoskeletonIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="32" cy="13" r="5" />
    <path d="M22 22 H42 L45 36 H19 Z" />
    <path d="M22 22 L15 35 M42 22 L49 35" />
    <path d="M26 36 V54 M38 36 V54 M23 46 H29 M35 46 H41" />
  </svg>
);

/** 32. Robotic Arm Lifting Cargo */
const LoaderCraneArmIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="8" y="48" width="20" height="6" rx="2" />
    <path d="M16 48 L22 28 L42 20 L48 31" />
    <rect x="38" y="34" width="16" height="14" rx="2" />
    <circle cx="22" cy="28" r="3" />
    <circle cx="42" cy="20" r="3" />
  </svg>
);

/** 33. AI Silicon Die with Pins */
const AiCoreDieIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="18" y="18" width="28" height="28" rx="4" />
    <path d="M25 38 L29 26 L33 38 M26.5 34 H31.5 M39 26 V38" />
    <path d="M24 11 V18 M32 11 V18 M40 11 V18 M24 46 V53 M32 46 V53 M40 46 V53" />
    <path d="M11 24 H18 M11 32 H18 M11 40 H18 M46 24 H53 M46 32 H53 M46 40 H53" />
  </svg>
);

/** 34. Smart Automated Lab / Factory */
const SmartFactoryIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 52 V30 L24 37 V30 L36 37 V24 H50 V52 Z" />
    <path d="M15 20 C19 16 25 16 29 20 M18 24 C21 21.5 24 21.5 27 24" />
    <rect x="20" y="43" width="6" height="9" />
    <rect x="32" y="43" width="6" height="9" />
  </svg>
);

/** 35. Automation Logic Nodes */
const LogicNodesIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="11" y="13" width="14" height="12" rx="2" />
    <rect x="39" y="25" width="14" height="12" rx="2" />
    <rect x="14" y="41" width="14" height="12" rx="2" />
    <path d="M25 19 H46 V25 M46 37 V47 H28" />
  </svg>
);

/** 36. Balancing Gyro Companion Bot */
const GyroScooterBotIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="22" y="12" width="20" height="14" rx="5" />
    <circle cx="28" cy="19" r="1.8" />
    <circle cx="36" cy="19" r="1.8" />
    <path d="M25 26 V42 H39 V26" />
    <circle cx="24" cy="48" r="6" />
    <circle cx="40" cy="48" r="6" />
  </svg>
);

/** 37. Visor Helmet Space Bot */
const VisorSpaceBotIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="32" cy="30" r="16" />
    <rect x="20" y="23" width="24" height="11" rx="5" />
    <path d="M16 48 H48 C48 53 41 55 32 55 C23 55 16 53 16 48 Z" />
    <line x1="32" y1="9" x2="32" y2="14" />
  </svg>
);

/** 38. Care / Lab Sensor Robot */
const LabCareBotIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="18" y="13" width="28" height="35" rx="8" />
    <rect x="24" y="19" width="16" height="8" rx="3" />
    <path d="M32 33 V41 M28 37 H36" />
    <path d="M12 28 H18 M46 28 H52 M24 48 V54 M40 48 V54" />
  </svg>
);

/** 39. Robotic Arm Radar Wi-Fi */
const WifiArmBotIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="13" y="48" width="20" height="6" rx="2" />
    <path d="M18 48 L22 30 L38 22 L46 28" />
    <circle cx="22" cy="30" r="3" />
    <path d="M40 43 C44 43 47 40 47 36 M36 47 C43 47 51 41 51 34" />
  </svg>
);

/** 40. Robotic Arm Mechanical Joint */
const ServoJointArmIcon: React.FC<SvgIconProps> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="22" cy="44" r="9" />
    <circle cx="22" cy="44" r="3" />
    <path d="M27 37 L42 18 M17 37 L35 14" />
    <circle cx="39" cy="16" r="5" />
    <path d="M44 16 H53 L56 22 M44 19 L51 24" />
  </svg>
);

const ALL_ROBOTICS_ICONS: React.FC<SvgIconProps>[] = [
  RobotHumanoidIcon,
  RoboticArmIcon,
  DroneQuadIcon,
  BionicHandIcon,
  NeuralBrainIcon,
  MicrochipAiIcon,
  RoverBotIcon,
  RobotDogIcon,
  ClawGripperIcon,
  Printer3dIcon,
  GearWrenchIcon,
  CyberEyeIcon,
  FloatingPodBotIcon,
  SmartAgvCarIcon,
  CyborgProfileIcon,
  ConveyorArmIcon,
  DeliveryDroneIcon,
  CloudBotIcon,
  GearBotIcon,
  MarsRoverIcon,
  RpaScreenIcon,
  BoxCompanionBotIcon,
  TrayServiceBotIcon,
  ArmCodingIcon,
  NavMapBotIcon,
  RoboFishIcon,
  DualArmStationIcon,
  BionicTapIcon,
  WeldingArmIcon,
  SensorGridIcon,
  ExoskeletonIcon,
  LoaderCraneArmIcon,
  AiCoreDieIcon,
  SmartFactoryIcon,
  LogicNodesIcon,
  GyroScooterBotIcon,
  VisorSpaceBotIcon,
  LabCareBotIcon,
  WifiArmBotIcon,
  ServoJointArmIcon,
];

interface TileBlueprint {
  Icon: React.FC<SvgIconProps>;
  colPct: number;
  rowPct: number;
  baseRotate: number;
  speed: number;
  phase: number;
}

// 50 symmetrically balanced slots: equal Left Wing (12), Right Wing (12), Top (10), Bottom (10) + 6 inner edge bridges
const LAYOUT_SLOTS: Array<[number, number]> = [
  // Top band (10 evenly spaced icons)
  [5, 7], [15, 11], [25, 6], [35, 11], [45, 6], [55, 11], [65, 6], [75, 11], [85, 6], [95, 10],
  // Left Wing (12 evenly staggered icons across x = 5..18, y = 23..78)
  [5, 24], [15, 27],
  [7, 37], [17, 40],
  [5, 50], [15, 53],
  [7, 63], [17, 66],
  [5, 76], [15, 79],
  [10, 16], [10, 86],
  // Right Wing (12 exact mirror icons across x = 83..95, y = 23..79)
  [85, 27], [95, 24],
  [83, 40], [93, 37],
  [85, 53], [95, 50],
  [83, 66], [93, 63],
  [85, 79], [95, 76],
  [90, 16], [90, 86],
  // Bottom band (10 evenly spaced icons)
  [5, 93], [15, 90], [25, 94], [35, 90], [45, 94], [55, 90], [65, 94], [75, 90], [85, 94], [95, 91],
  // 6 Inner bridges near card edges for seamless neural lines
  [25, 18], [75, 18], [23, 50], [77, 50], [25, 82], [75, 82],
];

const BACKDROP_TILES: TileBlueprint[] = LAYOUT_SLOTS.map(([colPct, rowPct], idx) => {
  const rotations = [-10, 7, -6, 9, -4];
  // Spread the 40 unique icons in a scrambled stride so adjacent tiles always show varied shapes
  const iconIdx = (idx * 7) % ALL_ROBOTICS_ICONS.length;
  return {
    Icon: ALL_ROBOTICS_ICONS[iconIdx],
    colPct,
    rowPct,
    baseRotate: rotations[idx % rotations.length],
    speed: 0.7 + (idx % 5) * 0.15,
    phase: idx * 0.85,
  };
});

const PANEL_NODES = [
  {
    Icon: MicrochipAiIcon,
    positionClass: "top-10 left-5",
    sizeClass: "h-10 w-10",
    animationClass: "animate-robotics-float",
    delay: "0s",
  },
  {
    Icon: GearWrenchIcon,
    positionClass: "top-14 right-7",
    sizeClass: "h-11 w-11",
    animationClass: "animate-robotics-spin",
    delay: "0s",
  },
  {
    Icon: RoboticArmIcon,
    positionClass: "bottom-12 left-7",
    sizeClass: "h-11 w-11",
    animationClass: "animate-robotics-float-reverse",
    delay: "1.1s",
  },
  {
    Icon: RobotDogIcon,
    positionClass: "top-1/2 left-10 -translate-y-1/2",
    sizeClass: "h-10 w-10",
    animationClass: "animate-robotics-float",
    delay: "0.8s",
  },
  {
    Icon: DroneQuadIcon,
    positionClass: "top-1/2 right-10 -translate-y-1/2",
    sizeClass: "h-10 w-10",
    animationClass: "animate-robotics-float-reverse",
    delay: "1.4s",
  },
  {
    Icon: FloatingPodBotIcon,
    positionClass: "bottom-10 right-9",
    sizeClass: "h-10 w-10",
    animationClass: "animate-robotics-float",
    delay: "0.6s",
  },
];

interface RoboticsBackdropProps {
  variant?: "backdrop" | "panel";
  tone?: "dark" | "light";
}

export const RoboticsBackdrop: React.FC<RoboticsBackdropProps> = ({
  variant = "backdrop",
  tone = "dark",
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const iconRefs = useRef<(HTMLDivElement | null)[]>([]);

  const tilesKey = BACKDROP_TILES.length;

  useEffect(() => {
    if (variant !== "backdrop") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const mouse = {
      x: -9999,
      y: -9999,
      active: false,
      pressed: false,
    };

    const nodes = BACKDROP_TILES.map((tile, i) => {
      const el = iconRefs.current[i];
      if (el) {
        el.style.left = `${tile.colPct}%`;
        el.style.top = `${tile.rowPct}%`;
      }
      return {
        bx: (tile.colPct / 100) * width,
        by: (tile.rowPct / 100) * height,
        x: (tile.colPct / 100) * width,
        y: (tile.rowPct / 100) * height,
        vx: 0,
        vy: 0,
        colPct: tile.colPct,
        rowPct: tile.rowPct,
        baseRotate: tile.baseRotate,
        speed: tile.speed,
        phase: tile.phase,
      };
    });

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      for (const n of nodes) {
        n.bx = (n.colPct / 100) * width;
        n.by = (n.rowPct / 100) * height;
        n.x = n.bx;
        n.y = n.by;
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };

    const handleMouseDown = () => {
      mouse.pressed = true;
    };

    const handleMouseUp = () => {
      mouse.pressed = false;
    };

    const handleMouseLeave = () => {
      mouse.active = false;
      mouse.pressed = false;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) {
        mouse.x = e.touches[0].clientX;
        mouse.y = e.touches[0].clientY;
        mouse.active = true;
      }
    };

    const handleTouchEnd = () => {
      mouse.active = false;
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mousedown", handleMouseDown, { passive: true });
    window.addEventListener("mouseup", handleMouseUp, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });

    let rafId = 0;
    const isLight = tone === "light";
    const startTime = performance.now();

    const tick = (now: number) => {
      const t = (now - startTime) * 0.001;
      ctx.clearRect(0, 0, width, height);

      const influenceRadius = mouse.pressed ? 260 : 210;
      const cursorLineRadius = mouse.pressed ? 340 : 285;
      const nodeLinkRadius = Math.max(220, Math.min(340, width * 0.19));

      // 1. Update node positions (ambient wander + elastic cursor drift)
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const driftX = prefersReducedMotion
          ? 0
          : Math.sin(t * n.speed + n.phase) * 10;
        const driftY = prefersReducedMotion
          ? 0
          : Math.cos(t * (n.speed * 0.85) + n.phase) * 10;

        const targetX = n.bx + driftX;
        const targetY = n.by + driftY;

        if (!prefersReducedMotion && mouse.active) {
          const dx = n.x - mouse.x;
          const dy = n.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < influenceRadius && dist > 1) {
            const force =
              ((influenceRadius - dist) / influenceRadius) *
              (mouse.pressed ? 2.1 : 1.15);
            n.vx += (dx / dist) * force * 2.5;
            n.vy += (dy / dist) * force * 2.5;
          }
        }

        // Elastic spring back to ambient anchor
        n.vx += (targetX - n.x) * 0.055;
        n.vy += (targetY - n.y) * 0.055;
        n.vx *= 0.84;
        n.vy *= 0.84;
        n.x += n.vx;
        n.y += n.vy;

        const el = iconRefs.current[i];
        if (el) {
          const dynamicRotate = n.baseRotate + n.vx * 0.65;
          el.style.transform = `translate3d(${(n.x - n.bx).toFixed(1)}px, ${(
            n.y - n.by
          ).toFixed(1)}px, 0) rotate(${dynamicRotate.toFixed(1)}deg)`;
        }
      }

      // 2. Draw always-visible neural constellation lines between neighboring robotics icons
      ctx.lineWidth = 1.25;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < nodeLinkRadius) {
            const alpha = (1 - dist / nodeLinkRadius) * (isLight ? 0.34 : 0.24);
            ctx.strokeStyle = isLight
              ? `rgba(2, 100, 165, ${alpha.toFixed(3)})`
              : `rgba(0, 207, 232, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }

      // 3. Draw bright interactive lines connecting cursor to nearby robotics icons
      if (mouse.active) {
        ctx.lineWidth = 1.75;
        for (let i = 0; i < nodes.length; i++) {
          const dx = nodes[i].x - mouse.x;
          const dy = nodes[i].y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < cursorLineRadius) {
            const alpha =
              (1 - dist / cursorLineRadius) * (isLight ? 0.68 : 0.7);
            ctx.strokeStyle = isLight
              ? `rgba(2, 132, 199, ${alpha.toFixed(3)})`
              : `rgba(0, 207, 232, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(mouse.x, mouse.y);
            ctx.lineTo(nodes[i].x, nodes[i].y);
            ctx.stroke();

            // Connection joint dot on connected node
            ctx.fillStyle = isLight
              ? `rgba(2, 132, 199, ${alpha.toFixed(3)})`
              : `rgba(0, 191, 166, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(nodes[i].x, nodes[i].y, 3, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Crisp cursor hub dot
        ctx.fillStyle = isLight
          ? "rgba(2, 100, 165, 0.5)"
          : "rgba(0, 207, 232, 0.6)";
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [variant, tone, tilesKey]);

  if (variant === "panel") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        {PANEL_NODES.map(
          ({ Icon, positionClass, sizeClass, animationClass, delay }, idx) => (
            <div
              key={`panel-${idx}`}
              style={{ animationDelay: delay }}
              className={`absolute ${positionClass} ${animationClass} text-white/15`}
            >
              <Icon className={sizeClass} />
            </div>
          )
        )}
      </div>
    );
  }

  const iconToneClass =
    tone === "light"
      ? "rounded-2xl bg-white/85 border border-sky-200/80 shadow-[0_4px_14px_rgba(2,100,165,0.08)] p-2 text-[#035B99]/75 backdrop-blur-[1px]"
      : "rounded-2xl bg-white/10 border border-white/15 p-2 text-white/30";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden select-none"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {BACKDROP_TILES.map((tile, idx) => {
        const Icon = tile.Icon;
        return (
          <div
            key={`tile-${idx}`}
            ref={(el) => {
              iconRefs.current[idx] = el;
            }}
            style={{
              left: `${tile.colPct}%`,
              top: `${tile.rowPct}%`,
              marginLeft: "-26px",
              marginTop: "-26px",
              transform: `rotate(${tile.baseRotate}deg)`,
              willChange: "transform",
            }}
            className={`absolute ${iconToneClass}`}
          >
            <Icon className="h-9 w-9 sm:h-10 sm:w-10" />
          </div>
        );
      })}
    </div>
  );
};
