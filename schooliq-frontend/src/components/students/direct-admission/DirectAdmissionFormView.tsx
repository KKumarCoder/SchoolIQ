"use client";

import React from "react";
import { StudentRegistrationFormView } from "@/components/students/registration/StudentRegistrationFormView";

export const DirectAdmissionFormView: React.FC = () => {
  return <StudentRegistrationFormView mode="direct" />;
};
