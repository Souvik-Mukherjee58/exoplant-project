import React, { useState } from 'react';
import SegmentedTabs from '../components/SegmentedTabs';
import { useMethodologyWeights } from '../features/methodology/hooks/useMethodologyWeights';
import { methodologyTabs } from '../features/methodology/constants';
import MethodologyHeader from '../features/methodology/MethodologyHeader';
import ContextSection from '../features/methodology/ContextSection';
import PipelineSection from '../features/methodology/PipelineSection';
import FrameworkSection from '../features/methodology/FrameworkSection';
import ConstraintsSection from '../features/methodology/ConstraintsSection';

const Methodology = () => {
  const [activeTab, setActiveTab] = useState('framework');
  const weightsData = useMethodologyWeights();

  const showAll = activeTab === 'all';

  return (
    <div className="space-y-8">
      {/* Header */}
      <MethodologyHeader />

      {/* Modular Tab Division Control */}
      <div>
        <SegmentedTabs tabs={methodologyTabs} activeTab={activeTab} onChange={setActiveTab} />
      </div>

      {/* SECTION 1: Scientific Context */}
      {(showAll || activeTab === 'context') && <ContextSection />}

      {/* SECTION 2: Data Pipeline */}
      {(showAll || activeTab === 'pipeline') && <PipelineSection />}

      {/* SECTION 3: Scoring Framework */}
      {(showAll || activeTab === 'framework') && <FrameworkSection weightsData={weightsData} />}

      {/* SECTION 4: Scientific Constraints */}
      {(showAll || activeTab === 'constraints') && <ConstraintsSection />}
    </div>
  );
};

export default Methodology;
