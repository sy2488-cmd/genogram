import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Select } from '@/components/Select';
import { Card } from '@/components/Card';
import { PersonData, SiblingData, ParentData, PartnerData, CoupleRelationshipData } from '@/types/genogram.types';
import { useAuthStore } from '@/store/authStore';
import styles from './HomePage.module.css';

const STEPS = [
  'Your Info',
  'Siblings',
  'Parents',
  'Partners & Children',
  'Review'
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
  const [selfBirthYear, setSelfBirthYear] = useState('');
  
  // Siblings state
  const [siblings, setSiblings] = useState<Array<Partial<SiblingData>>>([]);
  
  // Parents state
  const [motherName, setMotherName] = useState('');
  const [motherAlive, setMotherAlive] = useState(true);
  
  const [fatherName, setFatherName] = useState('');
  const [fatherAlive, setFatherAlive] = useState(true);
  
  const [parentsRelationship, setParentsRelationship] = useState<'married' | 'divorced' | 'separated' | 'never-together'>('married');
  
  // Partners state
  const [partners, setPartners] = useState<Array<Partial<PartnerData>>>([]);
  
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
      } as PersonData,
      siblings: siblings.filter(s => s.fullName) as SiblingData[],
      mother: motherName ? {
        fullName: motherName,
        gender: 'female' as const,
        isAlive: motherAlive,
        relationshipToSelf: 'biological' as const,
      } as ParentData : undefined,
      father: fatherName ? {
        fullName: fatherName,
        gender: 'male' as const,
        isAlive: fatherAlive,
        relationshipToSelf: 'biological' as const,
      } as ParentData : undefined,
      parentsRelationship: (motherName && fatherName) ? {
        type: parentsRelationship
      } as CoupleRelationshipData : undefined,
      partners: partners.filter(p => p.fullName) as PartnerData[],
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
    
    // Navigate to view page (we'll create this)
    navigate(`/genogram/local/${genogramData.id}`);
    setIsLoading(false);
  };
  
  const addSibling = () => {
    setSiblings([...siblings, {
      fullName: '',
      gender: 'male',
      isAlive: true,
      siblingType: 'full',
      isOlder: false,
    }]);
  };
  
  const removeSibling = (index: number) => {
    setSiblings(siblings.filter((_, i) => i !== index));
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
  };
  
  const removePartner = (index: number) => {
    setPartners(partners.filter((_, i) => i !== index));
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
  };
  
  const removeChild = (partnerIndex: number, childIndex: number) => {
    const updated = [...partners];
    updated[partnerIndex].children = updated[partnerIndex].children!.filter((_, i) => i !== childIndex);
    setPartners(updated);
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
          <p>Build a visual representation of your family tree in just a few steps</p>
          <p className={styles.notice}>
            <strong>Note:</strong> You can create genograms without signing in. Sign in to save and manage multiple genograms.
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
                  label="Your Name"
                  value={selfName}
                  onChange={(e) => setSelfName(e.target.value)}
                  required
                  placeholder="Your full name"
                />
                <Select
                  label="Your Gender"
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
                  onChange={(e) => setSelfBirthYear(e.target.value)}
                  placeholder="e.g., 1990"
                />
              </div>
            )}
            
            {currentStep === 1 && (
              <div className={styles.step}>
                <h3>Your Siblings</h3>
                <p className={styles.description}>Add your siblings (skip if you're an only child)</p>
                
                {siblings.map((sibling, idx) => (
                  <div key={idx} className={styles.personCard}>
                    <h4>Sibling {idx + 1}</h4>
                    <Input
                      label="Name"
                      value={sibling.fullName || ''}
                      onChange={(e) => updateSibling(idx, 'fullName', e.target.value)}
                      placeholder="Sibling's name"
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
                    <Button size="sm" variant="danger" onClick={() => removeSibling(idx)}>
                      Remove
                    </Button>
                  </div>
                ))}
                
                <Button variant="secondary" onClick={addSibling}>
                  + Add Sibling
                </Button>
              </div>
            )}
            
            {currentStep === 2 && (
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
                  <label className={styles.checkbox}>
                    <input
                      type="checkbox"
                      checked={motherAlive}
                      onChange={(e) => setMotherAlive(e.target.checked)}
                    />
                    Living
                  </label>
                </div>
                
                <div className={styles.personCard}>
                  <h4>Father</h4>
                  <Input
                    label="Name"
                    value={fatherName}
                    onChange={(e) => setFatherName(e.target.value)}
                    placeholder="Father's name (optional)"
                  />
                  <label className={styles.checkbox}>
                    <input
                      type="checkbox"
                      checked={fatherAlive}
                      onChange={(e) => setFatherAlive(e.target.checked)}
                    />
                    Living
                  </label>
                </div>
                
                {motherName && fatherName && (
                  <Select
                    label="Parents' Relationship"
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
            
            {currentStep === 3 && (
              <div className={styles.step}>
                <h3>Partners & Children</h3>
                <p className={styles.description}>Add your partners and children (skip if none)</p>
                
                {partners.map((partner, pIdx) => (
                  <div key={pIdx} className={styles.personCard}>
                    <h4>Partner {pIdx + 1}</h4>
                    <Input
                      label="Name"
                      value={partner.fullName || ''}
                      onChange={(e) => updatePartner(pIdx, 'fullName', e.target.value)}
                      placeholder="Partner's name"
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
                      label="Relationship Type"
                      value={partner.relationshipType || 'married'}
                      onChange={(e) => updatePartner(pIdx, 'relationshipType', e.target.value)}
                      options={[
                        { value: 'married', label: 'Married' },
                        { value: 'divorced', label: 'Divorced' },
                        { value: 'separated', label: 'Separated' },
                        { value: 'dating', label: 'Dating' },
                      ]}
                    />
                    
                    <h5>Children with {partner.fullName || 'this partner'}</h5>
                    {partner.children?.map((child, cIdx) => (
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
                        <Button size="sm" variant="danger" onClick={() => removeChild(pIdx, cIdx)}>
                          Remove Child
                        </Button>
                      </div>
                    ))}
                    <Button size="sm" onClick={() => addChild(pIdx)}>
                      + Add Child
                    </Button>
                    
                    <Button size="sm" variant="danger" onClick={() => removePartner(pIdx)}>
                      Remove Partner
                    </Button>
                  </div>
                ))}
                
                <Button variant="secondary" onClick={addPartner}>
                  + Add Partner
                </Button>
              </div>
            )}
            
            {currentStep === 4 && (
              <div className={styles.step}>
                <h3>Review & Create</h3>
                <div className={styles.review}>
                  <p><strong>Your Name:</strong> {selfName || 'Not provided'}</p>
                  <p><strong>Generations:</strong> {generations}</p>
                  <p><strong>Siblings:</strong> {siblings.filter(s => s.fullName).length}</p>
                  <p><strong>Parents:</strong> {[motherName, fatherName].filter(Boolean).join(' & ') || 'None'}</p>
                  <p><strong>Partners:</strong> {partners.filter(p => p.fullName).length}</p>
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
                <Button onClick={handleNext} disabled={currentStep === 0 && !selfName}>
                  Next
                </Button>
              ) : (
                <Button onClick={handleSubmit} isLoading={isLoading} disabled={!selfName}>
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
