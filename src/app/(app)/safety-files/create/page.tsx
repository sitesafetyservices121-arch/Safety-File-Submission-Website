"use client";
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { SafetyFileCreationForm } from '@/components/safety-files/safety-file-creation-form';
import { PageHeader } from '@/components/common/page-header';
import type { UserRole } from '@/types';

export default function CreateSafetyFilePage() {
  const router = useRouter();

  useEffect(() => {
    // This page should only be accessible to auditors
    const role = localStorage.getItem('userRole') as UserRole;
    if (role !== 'auditor') {
      router.push('/dashboard'); // Or an unauthorized page
    }
  }, [router]);

  return (
    <div className="animate-in fade-in-50 duration-500">
      <PageHeader
        title="Create New Safety File"
        description="Define project details and required documents for a new safety file."
      />
      <SafetyFileCreationForm />
    </div>
  );
}
