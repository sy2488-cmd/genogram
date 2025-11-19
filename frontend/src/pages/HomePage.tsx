import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Select } from '@/components/Select';
import { Card } from '@/components/Card';
import { PersonData, SiblingData, ParentData, PartnerData, CoupleRelationshipData, HealthHistory } from '@/types/genogram.types';
import { useAuthStore } from '@/store/authStore';
import styles from './HomePage.module.css';

const STEPS = [
  'Your Info',
  'Your Health',
  'Siblings',
  'Parents',
  'Parents\' Partners',
  'Your Partners & Children',
  'Review'
];

const MENTAL_HEALTH_OPTIONS = [
  'Depression',
  'Anxiety',
  'Bipolar Disorder',
  'Schizophrenia',
  'PTSD',
  'OCD',
  'ADHD',
  'Eating Disorder',
  'Other'
];

const PHYSICAL_HEALTH_OPTIONS = [
  'Diabetes',
  'Heart Disease',
  'Cancer',
  'Hypertension',
  'Stroke',
  'Asthma',
  'Chronic Pain',
  'Autoimmune Disease',
  'Other'
];

export default function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  
  // Setup state
  const [generations, setGenerations] = useState<3 | 4>(3);
  
  // Self info state
  const [selfName, setSelfName] = useState('');
  const [selfGender, setSelfGender] = useState<'male' | 'female' | 'non-binary'>('male');
  const [selfAge, setSelfAge] = useState('');
  const [selfBirthYear, setSelfBirthYear] = useState('');
  
  // Self health state
  const [selfMentalHealth, setSelfMentalHealth] = useState<string[]>([]);
  const [selfPhysicalHealth, setSelfPhysicalHealth] = useState<string[]>([]);
  const [selfAlcoholUse, setSelfAlcoholUse] = useState<'none' | 'social' | 'heavy' | 'recovering' | 'active-abuse'>('none');
  const [selfDrugUse, setSelfDrugUse] = useState<'none' | 'past' | 'recovering' | 'active-abuse'>('none');
  const [selfTobaccoUse, setSelfTobaccoUse] = useState<'none' | 'past' | 'current'>('none');
  const [selfSubstanceDetails, setSelfSubstanceDetails] = useState('');
  
  // Siblings state
  const [siblings, setSiblings] = useState<Array<Partial<SiblingData>>>([]);
  // Health data for siblings (indexed by sibling index)
  const [siblingHealth, setSiblingHealth] = useState<Array<{
    mentalHealth: string[];
    physicalHealth: string[];
    alcoholUse: string;
    drugUse: string;
    tobaccoUse: string;
    substanceDetails: string;
  }>>([]);
  
  // Parents state
  const [motherName, setMotherName] = useState('');
  const [motherAge, setMotherAge] = useState('');
  const [motherAlive, setMotherAlive] = useState(true);
  const [motherMentalHealth, setMotherMentalHealth] = useState<string[]>([]);
  const [motherPhysicalHealth, setMotherPhysicalHealth] = useState<string[]>([]);
  const [motherAlcoholUse, setMotherAlcoholUse] = useState<'none' | 'social' | 'heavy' | 'recovering' | 'active-abuse'>('none');
  const [motherDrugUse, setMotherDrugUse] = useState<'none' | 'past' | 'recovering' | 'active-abuse'>('none');
  const [motherTobaccoUse, setMotherTobaccoUse] = useState<'none' | 'past' | 'current'>('none');
  const [motherSubstanceDetails, setMotherSubstanceDetails] = useState('');
  
  const [fatherName, setFatherName] = useState('');
  const [fatherAge, setFatherAge] = useState('');
  const [fatherAlive, setFatherAlive] = useState(true);
  const [fatherMentalHealth, setFatherMentalHealth] = useState<string[]>([]);
  const [fatherPhysicalHealth, setFatherPhysicalHealth] = useState<string[]>([]);
  const [fatherAlcoholUse, setFatherAlcoholUse] = useState<'none' | 'social' | 'heavy' | 'recovering' | 'active-abuse'>('none');
  const [fatherDrugUse, setFatherDrugUse] = useState<'none' | 'past' | 'recovering' | 'active-abuse'>('none');
  const [fatherTobaccoUse, setFatherTobaccoUse] = useState<'none' | 'past' | 'current'>('none');
  const [fatherSubstanceDetails, setFatherSubstanceDetails] = useState('');
  
  const [parentsRelationship, setParentsRelationship] = useState<'married' | 'divorced' | 'separated' | 'never-together'>('married');
  
  // Step-parents/new partners
  const [motherHasNewPartner, setMotherHasNewPartner] = useState(false);
  const [motherNewPartnerName, setMotherNewPartnerName] = useState('');
  const [motherNewPartnerGender, setMotherNewPartnerGender] = useState<'male' | 'female' | 'non-binary'>('male');
  const [motherNewPartnerRelationship, setMotherNewPartnerRelationship] = useState<'married' | 'dating' | 'cohabiting'>('married');
  
  const [fatherHasNewPartner, setFatherHasNewPartner] = useState(false);
  const [fatherNewPartnerName, setFatherNewPartnerName] = useState('');
  const [fatherNewPartnerGender, setFatherNewPartnerGender] = useState<'male' | 'female' | 'non-binary'>('female');
  const [fatherNewPartnerRelationship, setFatherNewPartnerRelationship] = useState<'married' | 'dating' | 'cohabiting'>('married');
  
  // Partners state
  const [partners, setPartners] = useState<Array<Partial<PartnerData>>>([]);
  // Health data for partners (indexed by partner index)
  const [partnerHealth, setPartnerHealth] = useState<Array<{
    mentalHealth: string[];
    physicalHealth: string[];
    alcoholUse: string;
    drugUse: string;
    tobaccoUse: string;
    substanceDetails: string;
  }>>([]);
  // Health data for children (indexed by partner index, then child index)
  const [childrenHealth, setChildrenHealth] = useState<Array<Array<{
    mentalHealth: string[];
    physicalHealth: string[];
    alcoholUse: string;
    drugUse: string;
    tobaccoUse: string;
    substanceDetails: string;
  }>>>([]);
  
  const calculateAge = (birthYear: string): number | undefined => {
    const year = parseInt(birthYear);
    if (!year || isNaN(year)) return undefined;
    return new Date().getFullYear() - year;
  };
  
  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };
  
  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };
  
  const handleSubmit = async () => {
    setIsLoading(true);
    
    // Build health history for self
    const selfHealthHistory = buildHealthHistory(
      selfMentalHealth,
      selfPhysicalHealth,
      selfAlcoholUse,
      selfDrugUse,
      selfTobaccoUse,
      selfSubstanceDetails
    );
    
    // Build questionnaire data
    const questionnaireData = {
      generations,
      includeChildren: partners.length > 0,
      includePartners: partners.length > 0,
      self: {
        fullName: selfName,
        gender: selfGender,
        isAlive: true,
        birthYear: selfBirthYear ? parseInt(selfBirthYear) : undefined,
        age: selfAge ? parseInt(selfAge) : calculateAge(selfBirthYear),
        healthHistory: selfHealthHistory,
      } as PersonData,
      siblings: siblings.filter(s => s.fullName).map((sibling, idx) => ({
        ...sibling,
        healthHistory: buildHealthHistory(
          siblingHealth[idx]?.mentalHealth || [],
          siblingHealth[idx]?.physicalHealth || [],
          siblingHealth[idx]?.alcoholUse || 'none',
          siblingHealth[idx]?.drugUse || 'none',
          siblingHealth[idx]?.tobaccoUse || 'none',
          siblingHealth[idx]?.substanceDetails
        ),
      })) as SiblingData[],
      mother: motherName ? {
        fullName: motherName,
        gender: 'female' as const,
        isAlive: motherAlive,
        age: motherAge ? parseInt(motherAge) : undefined,
        relationshipToSelf: 'biological' as const,
        healthHistory: buildHealthHistory(
          motherMentalHealth,
          motherPhysicalHealth,
          motherAlcoholUse,
          motherDrugUse,
          motherTobaccoUse,
          motherSubstanceDetails
        ),
        newPartner: motherHasNewPartner && motherNewPartnerName ? {
          fullName: motherNewPartnerName,
          gender: motherNewPartnerGender,
          isAlive: true,
        } : undefined,
        newPartnerRelationship: motherHasNewPartner && motherNewPartnerName ? motherNewPartnerRelationship : undefined,
      } as ParentData : undefined,
      father: fatherName ? {
        fullName: fatherName,
        gender: 'male' as const,
        isAlive: fatherAlive,
        age: fatherAge ? parseInt(fatherAge) : undefined,
        relationshipToSelf: 'biological' as const,
        healthHistory: buildHealthHistory(
          fatherMentalHealth,
          fatherPhysicalHealth,
          fatherAlcoholUse,
          fatherDrugUse,
          fatherTobaccoUse,
          fatherSubstanceDetails
        ),
        newPartner: fatherHasNewPartner && fatherNewPartnerName ? {
          fullName: fatherNewPartnerName,
          gender: fatherNewPartnerGender,
          isAlive: true,
        } : undefined,
        newPartnerRelationship: fatherHasNewPartner && fatherNewPartnerName ? fatherNewPartnerRelationship : undefined,
      } as ParentData : undefined,
      parentsRelationship: (motherName && fatherName) ? {
        type: parentsRelationship
      } as CoupleRelationshipData : undefined,
      partners: partners.filter(p => p.fullName).map((partner, pIdx) => ({
        ...partner,
        healthHistory: buildHealthHistory(
          partnerHealth[pIdx]?.mentalHealth || [],
          partnerHealth[pIdx]?.physicalHealth || [],
          partnerHealth[pIdx]?.alcoholUse || 'none',
          partnerHealth[pIdx]?.drugUse || 'none',
          partnerHealth[pIdx]?.tobaccoUse || 'none',
          partnerHealth[pIdx]?.substanceDetails
        ),
        children: partner.children?.map((child, cIdx) => ({
          ...child,
          healthHistory: buildHealthHistory(
            childrenHealth[pIdx]?.[cIdx]?.mentalHealth || [],
            childrenHealth[pIdx]?.[cIdx]?.physicalHealth || [],
            childrenHealth[pIdx]?.[cIdx]?.alcoholUse || 'none',
            childrenHealth[pIdx]?.[cIdx]?.drugUse || 'none',
            childrenHealth[pIdx]?.[cIdx]?.tobaccoUse || 'none',
            childrenHealth[pIdx]?.[cIdx]?.substanceDetails
          ),
        })) || [],
      })) as PartnerData[],
      otherPeople: [],
    };
    
    // Store in localStorage for now
    const genogramData = {
      id: Date.now().toString(),
      title: `${selfName}'s Family Genogram`,
      generations,
      questionnaireData,
      createdAt: new Date().toISOString(),
    };
    
    // Store locally
    const savedGenograms = JSON.parse(localStorage.getItem('local_genograms') || '[]');
    savedGenograms.push(genogramData);
    localStorage.setItem('local_genograms', JSON.stringify(savedGenograms));
    
    // Navigate to view page
    navigate(`/genogram/local/${genogramData.id}`);
    setIsLoading(false);
  };
  
  const toggleMentalHealth = (condition: string) => {
    setSelfMentalHealth(prev =>
      prev.includes(condition)
        ? prev.filter(c => c !== condition)
        : [...prev, condition]
    );
  };
  
  const togglePhysicalHealth = (condition: string) => {
    setSelfPhysicalHealth(prev =>
      prev.includes(condition)
        ? prev.filter(c => c !== condition)
        : [...prev, condition]
    );
  };
  
  // Helper function to build health history from form data
  const buildHealthHistory = (
    mentalHealth: string[],
    physicalHealth: string[],
    alcoholUse: string,
    drugUse: string,
    tobaccoUse: string,
    substanceDetails?: string
  ): HealthHistory | undefined => {
    const hasMental = mentalHealth.length > 0;
    const hasPhysical = physicalHealth.length > 0;
    const hasSubstance = alcoholUse !== 'none' || drugUse !== 'none' || tobaccoUse !== 'none';
    
    if (!hasMental && !hasPhysical && !hasSubstance) {
      return undefined;
    }
    
    return {
      mentalHealth: hasMental ? mentalHealth : undefined,
      physicalHealth: hasPhysical ? physicalHealth : undefined,
      substanceUse: hasSubstance ? {
        alcohol: alcoholUse !== 'none' ? alcoholUse as any : undefined,
        drugs: drugUse !== 'none' ? drugUse as any : undefined,
        tobacco: tobaccoUse !== 'none' ? tobaccoUse as any : undefined,
        details: substanceDetails || undefined,
      } : undefined,
    };
  };
  
  // Helper function to render health questionnaire section
  const renderHealthQuestionnaire = (
    mentalHealth: string[],
    setMentalHealth: (value: string[]) => void,
    physicalHealth: string[],
    setPhysicalHealth: (value: string[]) => void,
    alcoholUse: string,
    setAlcoholUse: (value: any) => void,
    drugUse: string,
    setDrugUse: (value: any) => void,
    tobaccoUse: string,
    setTobaccoUse: (value: any) => void,
    substanceDetails: string,
    setSubstanceDetails: (value: string) => void
  ) => {
    const toggleMental = (condition: string) => {
      setMentalHealth(
        mentalHealth.includes(condition)
          ? mentalHealth.filter(c => c !== condition)
          : [...mentalHealth, condition]
      );
    };
    
    const togglePhysical = (condition: string) => {
      setPhysicalHealth(
        physicalHealth.includes(condition)
          ? physicalHealth.filter(c => c !== condition)
          : [...physicalHealth, condition]
      );
    };
    
    return (
      <div className={styles.healthSection}>
        <h4>Health History</h4>
        <p className={styles.description}>Select all that apply (optional)</p>
        
        <div className={styles.healthSubsection}>
          <h5>Mental Health History</h5>
          <div className={styles.checkboxGrid}>
            {MENTAL_HEALTH_OPTIONS.map(condition => (
              <label key={condition} className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={mentalHealth.includes(condition)}
                  onChange={() => toggleMental(condition)}
                />
                {condition}
              </label>
            ))}
          </div>
        </div>
        
        <div className={styles.healthSubsection}>
          <h5>Physical Health History</h5>
          <div className={styles.checkboxGrid}>
            {PHYSICAL_HEALTH_OPTIONS.map(condition => (
              <label key={condition} className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={physicalHealth.includes(condition)}
                  onChange={() => togglePhysical(condition)}
                />
                {condition}
              </label>
            ))}
          </div>
        </div>
        
        <div className={styles.healthSubsection}>
          <h5>Substance Use</h5>
          <Select
            label="Alcohol Use"
            value={alcoholUse}
            onChange={(e) => setAlcoholUse(e.target.value)}
            options={[
              { value: 'none', label: 'None' },
              { value: 'social', label: 'Social Drinker' },
              { value: 'heavy', label: 'Heavy Use' },
              { value: 'recovering', label: 'In Recovery' },
              { value: 'active-abuse', label: 'Active Abuse' },
            ]}
          />
          <Select
            label="Drug Use"
            value={drugUse}
            onChange={(e) => setDrugUse(e.target.value)}
            options={[
              { value: 'none', label: 'None' },
              { value: 'past', label: 'Past Use' },
              { value: 'recovering', label: 'In Recovery' },
              { value: 'active-abuse', label: 'Active Abuse' },
            ]}
          />
          <Select
            label="Tobacco Use"
            value={tobaccoUse}
            onChange={(e) => setTobaccoUse(e.target.value)}
            options={[
              { value: 'none', label: 'None' },
              { value: 'past', label: 'Past Use' },
              { value: 'current', label: 'Current User' },
            ]}
          />
          <Input
            label="Additional Details (optional)"
            value={substanceDetails}
            onChange={(e) => setSubstanceDetails(e.target.value)}
            placeholder="e.g., specific substances, duration, treatment history"
          />
        </div>
      </div>
    );
  };
  
  const addSibling = () => {
    setSiblings([...siblings, {
      fullName: '',
      gender: 'male',
      isAlive: true,
      siblingType: 'full',
      isOlder: false,
    }]);
    setSiblingHealth([...siblingHealth, {
      mentalHealth: [],
      physicalHealth: [],
      alcoholUse: 'none',
      drugUse: 'none',
      tobaccoUse: 'none',
      substanceDetails: '',
    }]);
  };
  
  const removeSibling = (index: number) => {
    setSiblings(siblings.filter((_, i) => i !== index));
    setSiblingHealth(siblingHealth.filter((_, i) => i !== index));
  };
  
  const updateSibling = (index: number, field: string, value: any) => {
    const updated = [...siblings];
    (updated[index] as any)[field] = value;
    setSiblings(updated);
  };
  
  const addPartner = () => {
    setPartners([...partners, {
      fullName: '',
      gender: 'female',
      isAlive: true,
      relationshipType: 'married',
      children: [],
    }]);
    setPartnerHealth([...partnerHealth, {
      mentalHealth: [],
      physicalHealth: [],
      alcoholUse: 'none',
      drugUse: 'none',
      tobaccoUse: 'none',
      substanceDetails: '',
    }]);
    setChildrenHealth([...childrenHealth, []]);
  };
  
  const removePartner = (index: number) => {
    setPartners(partners.filter((_, i) => i !== index));
    setPartnerHealth(partnerHealth.filter((_, i) => i !== index));
    setChildrenHealth(childrenHealth.filter((_, i) => i !== index));
  };
  
  const updatePartner = (index: number, field: string, value: any) => {
    const updated = [...partners];
    (updated[index] as any)[field] = value;
    setPartners(updated);
  };
  
  const addChild = (partnerIndex: number) => {
    const updated = [...partners];
    if (!updated[partnerIndex].children) {
      updated[partnerIndex].children = [];
    }
    updated[partnerIndex].children!.push({
      fullName: '',
      gender: 'male',
      isAlive: true,
      birthOrder: updated[partnerIndex].children!.length + 1,
      relationshipToSelf: 'biological',
    });
    setPartners(updated);
    
    // Add health data for new child
    const updatedChildrenHealth = [...childrenHealth];
    if (!updatedChildrenHealth[partnerIndex]) {
      updatedChildrenHealth[partnerIndex] = [];
    }
    updatedChildrenHealth[partnerIndex].push({
      mentalHealth: [],
      physicalHealth: [],
      alcoholUse: 'none',
      drugUse: 'none',
      tobaccoUse: 'none',
      substanceDetails: '',
    });
    setChildrenHealth(updatedChildrenHealth);
  };
  
  const removeChild = (partnerIndex: number, childIndex: number) => {
    const updated = [...partners];
    updated[partnerIndex].children = updated[partnerIndex].children!.filter((_, i) => i !== childIndex);
    setPartners(updated);
    
    // Remove health data for child
    const updatedChildrenHealth = [...childrenHealth];
    if (updatedChildrenHealth[partnerIndex]) {
      updatedChildrenHealth[partnerIndex] = updatedChildrenHealth[partnerIndex].filter((_, i) => i !== childIndex);
      setChildrenHealth(updatedChildrenHealth);
    }
  };
  
  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.logo}>
          <h1>Genogram Builder</h1>
        </div>
        <div className={styles.authButtons}>
          {user ? (
            <>
              <span className={styles.userName}>{user.email}</span>
              <Link to="/dashboard">
                <Button size="sm" variant="secondary">Dashboard</Button>
              </Link>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button size="sm" variant="secondary">Sign In</Button>
              </Link>
            </>
          )}
        </div>
      </header>
      
      <main className={styles.main}>
        <div className={styles.intro}>
          <h2>Create Your Family Genogram</h2>
          <p>Build a comprehensive visual representation of your family history</p>
          <p className={styles.notice}>
            <strong>Note:</strong> All information is confidential. Create without signing in or sign in to save permanently.
          </p>
        </div>
        
        <div className={styles.wizardContainer}>
          <div className={styles.progress}>
            <span>Step {currentStep + 1} of {STEPS.length}: {STEPS[currentStep]}</span>
          </div>
          
          <div className={styles.steps}>
            {STEPS.map((step, idx) => (
              <div
                key={idx}
                className={`${styles.stepIndicator} ${idx === currentStep ? styles.active : ''} ${idx < currentStep ? styles.completed : ''}`}
              >
                {idx < currentStep ? '✓' : idx + 1}
              </div>
            ))}
          </div>
          
          <Card className={styles.card}>
            {/* Step 0: Your Info */}
            {currentStep === 0 && (
              <div className={styles.step}>
                <h3>Tell us about yourself</h3>
                <Select
                  label="Number of Generations"
                  value={generations.toString()}
                  onChange={(e) => setGenerations(parseInt(e.target.value) as 3 | 4)}
                  options={[
                    { value: '3', label: '3 Generations (Parents → You → Children)' },
                    { value: '4', label: '4 Generations (Grandparents → Parents → You → Children)' },
                  ]}
                />
                <Input
                  label="Your Name *"
                  value={selfName}
                  onChange={(e) => setSelfName(e.target.value)}
                  required
                  placeholder="Your full name"
                />
                <Input
                  label="Your Age *"
                  type="number"
                  value={selfAge}
                  onChange={(e) => {
                    setSelfAge(e.target.value);
                    if (e.target.value) {
                      const year = new Date().getFullYear() - parseInt(e.target.value);
                      setSelfBirthYear(year.toString());
                    }
                  }}
                  required
                  placeholder="e.g., 35"
                />
                <Select
                  label="Your Gender *"
                  value={selfGender}
                  onChange={(e) => setSelfGender(e.target.value as any)}
                  options={[
                    { value: 'male', label: 'Male' },
                    { value: 'female', label: 'Female' },
                    { value: 'non-binary', label: 'Non-binary' },
                  ]}
                />
                <Input
                  label="Birth Year (optional)"
                  type="number"
                  value={selfBirthYear}
                  onChange={(e) => {
                    setSelfBirthYear(e.target.value);
                    if (e.target.value) {
                      const age = new Date().getFullYear() - parseInt(e.target.value);
                      setSelfAge(age.toString());
                    }
                  }}
                  placeholder="e.g., 1990"
                />
              </div>
            )}
            
            {/* Step 1: Your Health */}
            {currentStep === 1 && (
              <div className={styles.step}>
                <h3>Your Health History</h3>
                <p className={styles.description}>Select all that apply. This information helps create an accurate medical genogram.</p>
                
                <div className={styles.healthSection}>
                  <h4>Mental Health History</h4>
                  <div className={styles.checkboxGrid}>
                    {MENTAL_HEALTH_OPTIONS.map(condition => (
                      <label key={condition} className={styles.checkboxLabel}>
                        <input
                          type="checkbox"
                          checked={selfMentalHealth.includes(condition)}
                          onChange={() => toggleMentalHealth(condition)}
                        />
                        {condition}
                      </label>
                    ))}
                  </div>
                </div>
                
                <div className={styles.healthSection}>
                  <h4>Physical Health History</h4>
                  <div className={styles.checkboxGrid}>
                    {PHYSICAL_HEALTH_OPTIONS.map(condition => (
                      <label key={condition} className={styles.checkboxLabel}>
                        <input
                          type="checkbox"
                          checked={selfPhysicalHealth.includes(condition)}
                          onChange={() => togglePhysicalHealth(condition)}
                        />
                        {condition}
                      </label>
                    ))}
                  </div>
                </div>
                
                <div className={styles.healthSection}>
                  <h4>Substance Use</h4>
                  <Select
                    label="Alcohol Use"
                    value={selfAlcoholUse}
                    onChange={(e) => setSelfAlcoholUse(e.target.value as any)}
                    options={[
                      { value: 'none', label: 'None' },
                      { value: 'social', label: 'Social Drinker' },
                      { value: 'heavy', label: 'Heavy Use' },
                      { value: 'recovering', label: 'In Recovery' },
                      { value: 'active-abuse', label: 'Active Abuse' },
                    ]}
                  />
                  <Select
                    label="Drug Use"
                    value={selfDrugUse}
                    onChange={(e) => setSelfDrugUse(e.target.value as any)}
                    options={[
                      { value: 'none', label: 'None' },
                      { value: 'past', label: 'Past Use' },
                      { value: 'recovering', label: 'In Recovery' },
                      { value: 'active-abuse', label: 'Active Abuse' },
                    ]}
                  />
                  <Select
                    label="Tobacco Use"
                    value={selfTobaccoUse}
                    onChange={(e) => setSelfTobaccoUse(e.target.value as any)}
                    options={[
                      { value: 'none', label: 'None' },
                      { value: 'past', label: 'Past Use' },
                      { value: 'current', label: 'Current User' },
                    ]}
                  />
                  <Input
                    label="Additional Details (optional)"
                    value={selfSubstanceDetails}
                    onChange={(e) => setSelfSubstanceDetails(e.target.value)}
                    placeholder="e.g., specific substances, duration, treatment history"
                  />
                </div>
              </div>
            )}
            
            {/* Step 2: Siblings */}
            {currentStep === 2 && (
              <div className={styles.step}>
                <h3>Your Siblings</h3>
                <p className={styles.description}>Add your siblings (skip if you're an only child)</p>
                
                {siblings.map((sibling, idx) => {
                  const health = siblingHealth[idx] || {
                    mentalHealth: [],
                    physicalHealth: [],
                    alcoholUse: 'none',
                    drugUse: 'none',
                    tobaccoUse: 'none',
                    substanceDetails: '',
                  };
                  
                  return (
                    <div key={idx} className={styles.personCard}>
                      <h4>Sibling {idx + 1}</h4>
                      <Input
                        label="Name"
                        value={sibling.fullName || ''}
                        onChange={(e) => updateSibling(idx, 'fullName', e.target.value)}
                        placeholder="Sibling's name"
                      />
                      <Input
                        label="Age"
                        type="number"
                        value={sibling.age?.toString() || ''}
                        onChange={(e) => updateSibling(idx, 'age', e.target.value ? parseInt(e.target.value) : undefined)}
                        placeholder="Sibling's age"
                      />
                      <Select
                        label="Gender"
                        value={sibling.gender || 'male'}
                        onChange={(e) => updateSibling(idx, 'gender', e.target.value)}
                        options={[
                          { value: 'male', label: 'Male' },
                          { value: 'female', label: 'Female' },
                          { value: 'non-binary', label: 'Non-binary' },
                        ]}
                      />
                      <Select
                        label="Sibling Type"
                        value={sibling.siblingType || 'full'}
                        onChange={(e) => updateSibling(idx, 'siblingType', e.target.value)}
                        options={[
                          { value: 'full', label: 'Full Sibling (same parents)' },
                          { value: 'half', label: 'Half Sibling (one shared parent)' },
                          { value: 'step', label: 'Step Sibling (no shared parents)' },
                        ]}
                      />
                      {sibling.siblingType === 'half' && (
                        <Select
                          label="Shared Parent"
                          value={sibling.sharedParent || 'mother'}
                          onChange={(e) => updateSibling(idx, 'sharedParent', e.target.value)}
                          options={[
                            { value: 'mother', label: 'Mother' },
                            { value: 'father', label: 'Father' },
                          ]}
                        />
                      )}
                      <label className={styles.checkbox}>
                        <input
                          type="checkbox"
                          checked={sibling.isOlder || false}
                          onChange={(e) => updateSibling(idx, 'isOlder', e.target.checked)}
                        />
                        Older than me
                      </label>
                      
                      {renderHealthQuestionnaire(
                        health.mentalHealth,
                        (val) => {
                          const updated = [...siblingHealth];
                          if (!updated[idx]) updated[idx] = { ...health };
                          updated[idx].mentalHealth = val;
                          setSiblingHealth(updated);
                        },
                        health.physicalHealth,
                        (val) => {
                          const updated = [...siblingHealth];
                          if (!updated[idx]) updated[idx] = { ...health };
                          updated[idx].physicalHealth = val;
                          setSiblingHealth(updated);
                        },
                        health.alcoholUse,
                        (val) => {
                          const updated = [...siblingHealth];
                          if (!updated[idx]) updated[idx] = { ...health };
                          updated[idx].alcoholUse = val;
                          setSiblingHealth(updated);
                        },
                        health.drugUse,
                        (val) => {
                          const updated = [...siblingHealth];
                          if (!updated[idx]) updated[idx] = { ...health };
                          updated[idx].drugUse = val;
                          setSiblingHealth(updated);
                        },
                        health.tobaccoUse,
                        (val) => {
                          const updated = [...siblingHealth];
                          if (!updated[idx]) updated[idx] = { ...health };
                          updated[idx].tobaccoUse = val;
                          setSiblingHealth(updated);
                        },
                        health.substanceDetails,
                        (val) => {
                          const updated = [...siblingHealth];
                          if (!updated[idx]) updated[idx] = { ...health };
                          updated[idx].substanceDetails = val;
                          setSiblingHealth(updated);
                        }
                      )}
                      
                      <Button size="sm" variant="danger" onClick={() => removeSibling(idx)}>
                        Remove
                      </Button>
                    </div>
                  );
                })}
                
                <Button variant="secondary" onClick={addSibling}>
                  + Add Sibling
                </Button>
              </div>
            )}
            
            {/* Step 3: Parents */}
            {currentStep === 3 && (
              <div className={styles.step}>
                <h3>Your Parents</h3>
                
                <div className={styles.personCard}>
                  <h4>Mother</h4>
                  <Input
                    label="Name"
                    value={motherName}
                    onChange={(e) => setMotherName(e.target.value)}
                    placeholder="Mother's name (optional)"
                  />
                  <Input
                    label="Age"
                    type="number"
                    value={motherAge}
                    onChange={(e) => setMotherAge(e.target.value)}
                    placeholder="Mother's age"
                  />
                  <label className={styles.checkbox}>
                    <input
                      type="checkbox"
                      checked={motherAlive}
                      onChange={(e) => setMotherAlive(e.target.checked)}
                    />
                    Living
                  </label>
                  
                  {renderHealthQuestionnaire(
                    motherMentalHealth,
                    setMotherMentalHealth,
                    motherPhysicalHealth,
                    setMotherPhysicalHealth,
                    motherAlcoholUse,
                    setMotherAlcoholUse,
                    motherDrugUse,
                    setMotherDrugUse,
                    motherTobaccoUse,
                    setMotherTobaccoUse,
                    motherSubstanceDetails,
                    setMotherSubstanceDetails
                  )}
                </div>
                
                <div className={styles.personCard}>
                  <h4>Father</h4>
                  <Input
                    label="Name"
                    value={fatherName}
                    onChange={(e) => setFatherName(e.target.value)}
                    placeholder="Father's name (optional)"
                  />
                  <Input
                    label="Age"
                    type="number"
                    value={fatherAge}
                    onChange={(e) => setFatherAge(e.target.value)}
                    placeholder="Father's age"
                  />
                  <label className={styles.checkbox}>
                    <input
                      type="checkbox"
                      checked={fatherAlive}
                      onChange={(e) => setFatherAlive(e.target.checked)}
                    />
                    Living
                  </label>
                  
                  {renderHealthQuestionnaire(
                    fatherMentalHealth,
                    setFatherMentalHealth,
                    fatherPhysicalHealth,
                    setFatherPhysicalHealth,
                    fatherAlcoholUse,
                    setFatherAlcoholUse,
                    fatherDrugUse,
                    setFatherDrugUse,
                    fatherTobaccoUse,
                    setFatherTobaccoUse,
                    fatherSubstanceDetails,
                    setFatherSubstanceDetails
                  )}
                </div>
                
                {motherName && fatherName && (
                  <Select
                    label="Parents' Relationship Status"
                    value={parentsRelationship}
                    onChange={(e) => setParentsRelationship(e.target.value as any)}
                    options={[
                      { value: 'married', label: 'Married' },
                      { value: 'divorced', label: 'Divorced' },
                      { value: 'separated', label: 'Separated' },
                      { value: 'never-together', label: 'Never Together' },
                    ]}
                  />
                )}
              </div>
            )}
            
            {/* Step 4: Parents' New Partners */}
            {currentStep === 4 && (
              <div className={styles.step}>
                <h3>Parents' Current Partners</h3>
                <p className={styles.description}>If either parent has remarried or has a new partner</p>
                
                {motherName && (
                  <div className={styles.personCard}>
                    <h4>Mother's Current Partner</h4>
                    <label className={styles.checkbox}>
                      <input
                        type="checkbox"
                        checked={motherHasNewPartner}
                        onChange={(e) => setMotherHasNewPartner(e.target.checked)}
                      />
                      Mother has a new partner/spouse
                    </label>
                    
                    {motherHasNewPartner && (
                      <>
                        <Input
                          label="Partner's Name"
                          value={motherNewPartnerName}
                          onChange={(e) => setMotherNewPartnerName(e.target.value)}
                          placeholder="Step-parent's name"
                        />
                        <Select
                          label="Gender"
                          value={motherNewPartnerGender}
                          onChange={(e) => setMotherNewPartnerGender(e.target.value as any)}
                          options={[
                            { value: 'male', label: 'Male' },
                            { value: 'female', label: 'Female' },
                            { value: 'non-binary', label: 'Non-binary' },
                          ]}
                        />
                        <Select
                          label="Relationship Type"
                          value={motherNewPartnerRelationship}
                          onChange={(e) => setMotherNewPartnerRelationship(e.target.value as any)}
                          options={[
                            { value: 'married', label: 'Married' },
                            { value: 'cohabiting', label: 'Living Together' },
                            { value: 'dating', label: 'Dating' },
                          ]}
                        />
                      </>
                    )}
                  </div>
                )}
                
                {fatherName && (
                  <div className={styles.personCard}>
                    <h4>Father's Current Partner</h4>
                    <label className={styles.checkbox}>
                      <input
                        type="checkbox"
                        checked={fatherHasNewPartner}
                        onChange={(e) => setFatherHasNewPartner(e.target.checked)}
                      />
                      Father has a new partner/spouse
                    </label>
                    
                    {fatherHasNewPartner && (
                      <>
                        <Input
                          label="Partner's Name"
                          value={fatherNewPartnerName}
                          onChange={(e) => setFatherNewPartnerName(e.target.value)}
                          placeholder="Step-parent's name"
                        />
                        <Select
                          label="Gender"
                          value={fatherNewPartnerGender}
                          onChange={(e) => setFatherNewPartnerGender(e.target.value as any)}
                          options={[
                            { value: 'male', label: 'Male' },
                            { value: 'female', label: 'Female' },
                            { value: 'non-binary', label: 'Non-binary' },
                          ]}
                        />
                        <Select
                          label="Relationship Type"
                          value={fatherNewPartnerRelationship}
                          onChange={(e) => setFatherNewPartnerRelationship(e.target.value as any)}
                          options={[
                            { value: 'married', label: 'Married' },
                            { value: 'cohabiting', label: 'Living Together' },
                            { value: 'dating', label: 'Dating' },
                          ]}
                        />
                      </>
                    )}
                  </div>
                )}
                
                {!motherName && !fatherName && (
                  <p className={styles.description}>No parent information to add partners for. You can skip this step.</p>
                )}
              </div>
            )}
            
            {/* Step 5: Your Partners & Children */}
            {currentStep === 5 && (
              <div className={styles.step}>
                <h3>Your Partners & Children</h3>
                <p className={styles.description}>Add your partners and children (skip if none)</p>
                
                {partners.map((partner, pIdx) => {
                  const partnerHealthData = partnerHealth[pIdx] || {
                    mentalHealth: [],
                    physicalHealth: [],
                    alcoholUse: 'none',
                    drugUse: 'none',
                    tobaccoUse: 'none',
                    substanceDetails: '',
                  };
                  
                  return (
                    <div key={pIdx} className={styles.personCard}>
                      <h4>Partner {pIdx + 1}</h4>
                      <Input
                        label="Name"
                        value={partner.fullName || ''}
                        onChange={(e) => updatePartner(pIdx, 'fullName', e.target.value)}
                        placeholder="Partner's name"
                      />
                      <Input
                        label="Age"
                        type="number"
                        value={partner.age?.toString() || ''}
                        onChange={(e) => updatePartner(pIdx, 'age', e.target.value ? parseInt(e.target.value) : undefined)}
                        placeholder="Partner's age"
                      />
                      <Select
                        label="Gender"
                        value={partner.gender || 'female'}
                        onChange={(e) => updatePartner(pIdx, 'gender', e.target.value)}
                        options={[
                          { value: 'male', label: 'Male' },
                          { value: 'female', label: 'Female' },
                          { value: 'non-binary', label: 'Non-binary' },
                        ]}
                      />
                      <Select
                        label="Relationship Status"
                        value={partner.relationshipType || 'married'}
                        onChange={(e) => updatePartner(pIdx, 'relationshipType', e.target.value)}
                        options={[
                          { value: 'married', label: 'Married' },
                          { value: 'divorced', label: 'Divorced' },
                          { value: 'separated', label: 'Separated' },
                          { value: 'cohabiting', label: 'Living Together' },
                          { value: 'dating', label: 'Dating' },
                        ]}
                      />
                      
                      {renderHealthQuestionnaire(
                        partnerHealthData.mentalHealth,
                        (val) => {
                          const updated = [...partnerHealth];
                          if (!updated[pIdx]) updated[pIdx] = { ...partnerHealthData };
                          updated[pIdx].mentalHealth = val;
                          setPartnerHealth(updated);
                        },
                        partnerHealthData.physicalHealth,
                        (val) => {
                          const updated = [...partnerHealth];
                          if (!updated[pIdx]) updated[pIdx] = { ...partnerHealthData };
                          updated[pIdx].physicalHealth = val;
                          setPartnerHealth(updated);
                        },
                        partnerHealthData.alcoholUse,
                        (val) => {
                          const updated = [...partnerHealth];
                          if (!updated[pIdx]) updated[pIdx] = { ...partnerHealthData };
                          updated[pIdx].alcoholUse = val;
                          setPartnerHealth(updated);
                        },
                        partnerHealthData.drugUse,
                        (val) => {
                          const updated = [...partnerHealth];
                          if (!updated[pIdx]) updated[pIdx] = { ...partnerHealthData };
                          updated[pIdx].drugUse = val;
                          setPartnerHealth(updated);
                        },
                        partnerHealthData.tobaccoUse,
                        (val) => {
                          const updated = [...partnerHealth];
                          if (!updated[pIdx]) updated[pIdx] = { ...partnerHealthData };
                          updated[pIdx].tobaccoUse = val;
                          setPartnerHealth(updated);
                        },
                        partnerHealthData.substanceDetails,
                        (val) => {
                          const updated = [...partnerHealth];
                          if (!updated[pIdx]) updated[pIdx] = { ...partnerHealthData };
                          updated[pIdx].substanceDetails = val;
                          setPartnerHealth(updated);
                        }
                      )}
                      
                      <h5>Children with {partner.fullName || 'this partner'}</h5>
                      {partner.children?.map((child, cIdx) => {
                        const childHealthData = childrenHealth[pIdx]?.[cIdx] || {
                          mentalHealth: [],
                          physicalHealth: [],
                          alcoholUse: 'none',
                          drugUse: 'none',
                          tobaccoUse: 'none',
                          substanceDetails: '',
                        };
                        
                        return (
                          <div key={cIdx} className={styles.childCard}>
                            <Input
                              label={`Child ${cIdx + 1} Name`}
                              value={(child as any).fullName || ''}
                              onChange={(e) => {
                                const updated = [...partners];
                                (updated[pIdx].children![cIdx] as any).fullName = e.target.value;
                                setPartners(updated);
                              }}
                              placeholder="Child's name"
                            />
                            <Input
                              label="Age"
                              type="number"
                              value={(child as any).age || ''}
                              onChange={(e) => {
                                const updated = [...partners];
                                (updated[pIdx].children![cIdx] as any).age = e.target.value ? parseInt(e.target.value) : undefined;
                                setPartners(updated);
                              }}
                              placeholder="Child's age"
                            />
                            
                            {renderHealthQuestionnaire(
                              childHealthData.mentalHealth,
                              (val) => {
                                const updated = [...childrenHealth];
                                if (!updated[pIdx]) updated[pIdx] = [];
                                if (!updated[pIdx][cIdx]) updated[pIdx][cIdx] = { ...childHealthData };
                                updated[pIdx][cIdx].mentalHealth = val;
                                setChildrenHealth(updated);
                              },
                              childHealthData.physicalHealth,
                              (val) => {
                                const updated = [...childrenHealth];
                                if (!updated[pIdx]) updated[pIdx] = [];
                                if (!updated[pIdx][cIdx]) updated[pIdx][cIdx] = { ...childHealthData };
                                updated[pIdx][cIdx].physicalHealth = val;
                                setChildrenHealth(updated);
                              },
                              childHealthData.alcoholUse,
                              (val) => {
                                const updated = [...childrenHealth];
                                if (!updated[pIdx]) updated[pIdx] = [];
                                if (!updated[pIdx][cIdx]) updated[pIdx][cIdx] = { ...childHealthData };
                                updated[pIdx][cIdx].alcoholUse = val;
                                setChildrenHealth(updated);
                              },
                              childHealthData.drugUse,
                              (val) => {
                                const updated = [...childrenHealth];
                                if (!updated[pIdx]) updated[pIdx] = [];
                                if (!updated[pIdx][cIdx]) updated[pIdx][cIdx] = { ...childHealthData };
                                updated[pIdx][cIdx].drugUse = val;
                                setChildrenHealth(updated);
                              },
                              childHealthData.tobaccoUse,
                              (val) => {
                                const updated = [...childrenHealth];
                                if (!updated[pIdx]) updated[pIdx] = [];
                                if (!updated[pIdx][cIdx]) updated[pIdx][cIdx] = { ...childHealthData };
                                updated[pIdx][cIdx].tobaccoUse = val;
                                setChildrenHealth(updated);
                              },
                              childHealthData.substanceDetails,
                              (val) => {
                                const updated = [...childrenHealth];
                                if (!updated[pIdx]) updated[pIdx] = [];
                                if (!updated[pIdx][cIdx]) updated[pIdx][cIdx] = { ...childHealthData };
                                updated[pIdx][cIdx].substanceDetails = val;
                                setChildrenHealth(updated);
                              }
                            )}
                            
                            <Button size="sm" variant="danger" onClick={() => removeChild(pIdx, cIdx)}>
                              Remove Child
                            </Button>
                          </div>
                        );
                      })}
                      <Button size="sm" onClick={() => addChild(pIdx)}>
                        + Add Child
                      </Button>
                      
                      <Button size="sm" variant="danger" onClick={() => removePartner(pIdx)}>
                        Remove Partner
                      </Button>
                    </div>
                  );
                })}
                
                <Button variant="secondary" onClick={addPartner}>
                  + Add Partner
                </Button>
              </div>
            )}
            
            {/* Step 6: Review */}
            {currentStep === 6 && (
              <div className={styles.step}>
                <h3>Review & Create</h3>
                <div className={styles.review}>
                  <p><strong>Your Name:</strong> {selfName || 'Not provided'}</p>
                  <p><strong>Age:</strong> {selfAge || 'Not provided'}</p>
                  <p><strong>Generations:</strong> {generations}</p>
                  <p><strong>Mental Health:</strong> {selfMentalHealth.length > 0 ? selfMentalHealth.join(', ') : 'None reported'}</p>
                  <p><strong>Physical Health:</strong> {selfPhysicalHealth.length > 0 ? selfPhysicalHealth.join(', ') : 'None reported'}</p>
                  <p><strong>Substance Use:</strong> {
                    [
                      selfAlcoholUse !== 'none' && `Alcohol: ${selfAlcoholUse}`,
                      selfDrugUse !== 'none' && `Drugs: ${selfDrugUse}`,
                      selfTobaccoUse !== 'none' && `Tobacco: ${selfTobaccoUse}`
                    ].filter(Boolean).join(', ') || 'None reported'
                  }</p>
                  <p><strong>Siblings:</strong> {siblings.filter(s => s.fullName).length}</p>
                  <p><strong>Parents:</strong> {[motherName, fatherName].filter(Boolean).join(' & ') || 'None'}</p>
                  {motherHasNewPartner && <p><strong>Mother's Partner:</strong> {motherNewPartnerName}</p>}
                  {fatherHasNewPartner && <p><strong>Father's Partner:</strong> {fatherNewPartnerName}</p>}
                  <p><strong>Your Partners:</strong> {partners.filter(p => p.fullName).length}</p>
                  <p><strong>Total Children:</strong> {partners.reduce((sum, p) => sum + (p.children?.length || 0), 0)}</p>
                </div>
                
                {!user && (
                  <div className={styles.signInPrompt}>
                    <p>💡 <strong>Sign in to save your genogram</strong> and create more in the future.</p>
                    <Link to="/login">
                      <Button variant="secondary">Sign In / Sign Up</Button>
                    </Link>
                    <p className={styles.orText}>or continue without signing in</p>
                  </div>
                )}
              </div>
            )}
            
            <div className={styles.actions}>
              {currentStep > 0 && (
                <Button variant="secondary" onClick={handlePrev}>
                  Previous
                </Button>
              )}
              
              {currentStep < STEPS.length - 1 ? (
                <Button 
                  onClick={handleNext} 
                  disabled={currentStep === 0 && (!selfName || !selfAge)}
                >
                  Next
                </Button>
              ) : (
                <Button onClick={handleSubmit} isLoading={isLoading} disabled={!selfName || !selfAge}>
                  Create Genogram
                </Button>
              )}
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
