// app/(dashboard)/dashboard/analysis/page.js
'use client'
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import ProjectSetup from '@/components/analysis/ProjectSetup';
import UploadFiles from '@/components/analysis/UploadFiles';
import CompanyContext from '@/components/analysis/CompanyContext';
import ReviewStart from '@/components/analysis/ReviewStart';
import AnalysisProcessing from './start/page';

const AnalysisPage = () => {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [projectData, setProjectData] = useState(null);
  const [fileData, setFileData] = useState(null);
  const [companyData, setCompanyData] = useState(null);
  const [isAnalysisStarted, setIsAnalysisStarted] = useState(false);

  const handleProjectSetupNext = (data) => {
    setProjectData(data);
    setCurrentStep(2);
  };

  const handleUploadNext = (data) => {
    setFileData(data);
    setCurrentStep(3);
  };

  const handleCompanyNext = (data) => {
    setCompanyData(data);
    setCurrentStep(4);
  };

  const handleStartAnalysis = (allData) => {
    // Here you would typically send data to your backend
    console.log('Starting analysis with data:', allData);
    setIsAnalysisStarted(true);
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // If analysis has started, show the processing component
  if (isAnalysisStarted) {
    return <AnalysisProcessing />;
  }

  // Render the appropriate step component
  switch (currentStep) {
    case 1:
      return (
        <ProjectSetup 
          onNext={handleProjectSetupNext}
        />
      );
    
    case 2:
      return (
        <UploadFiles 
          onNext={handleUploadNext}
          onBack={handleBack}
          projectData={projectData}
        />
      );
    
    case 3:
      return (
        <CompanyContext 
          onNext={handleCompanyNext}
          onBack={handleBack}
          projectData={projectData}
          fileData={fileData}
        />
      );
    
    case 4:
      return (
        <ReviewStart 
          onStart={handleStartAnalysis}
          onBack={handleBack}
          projectData={projectData}
          fileData={fileData}
          companyData={companyData}
        />
      );
    
    default:
      return (
        <ProjectSetup 
          onNext={handleProjectSetupNext}
        />
      );
  }
};

export default AnalysisPage;