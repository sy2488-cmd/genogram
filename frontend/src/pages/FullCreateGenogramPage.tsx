import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Select } from '@/components/Select';
import { Card } from '@/components/Card';
import { useGenogramStore } from '@/store/genogramStore';
import { useQuestionnaireStore } from '@/store/questionnaireStore';
import { PersonData, SiblingData, ParentData, PartnerData, ChildData, CoupleRelationshipData } from '@/types/genogram.types';
import styles from './FullCreateGenogramPage.module.css';

const STEPS = [
  'Setup',
  'Your Info',
  'Siblings',
  'Parents',
  'Partners & Children',
  'Review'
];

export default function FullCreateGenogramPage() {
  const navigate = useNavigate();
  const { createGenogram, isLoading } = useGenogramStore();
  const { data, updateData, currentStep, setStep, nextStep, prevStep, resetQuestionnaire } = useQuestionnaireStore();
  
  const [title, setTitle] = useState('My Genogram');
  
  // Setup step state
  const [generations, setGenerations] = useState<3 | 4>(data.generations || 3);
  
  // Self info state
  const [selfName, setSelfName] = useState(data.self?.fullName || '');
  const [selfGender, setSelfGender] = useState<'male' | 'female' | 'non-binary'>(data.self?.gender || 'male');
  const [selfBirthYear, setSelfBirthYear] = useState(data.self?.birthYear?.toString() || '');
  
  // Siblings state
  const [siblings, setSiblings] = useState<Array<Partial<SiblingData>>>(data.siblings || []);
  
  // Parents state
  const [motherName, setMotherName] = useState(data.mother?.fullName || '');
  const [motherGender, setMotherGender] = useState<'female' | 'male' | 'non-binary'>(data.mother?.gender || 'female');
  const [motherAlive, setMotherAlive] = useState(data.mother?.isAlive ?? true);
  
  const [fatherName, setFatherName] = useState(data.father?.fullName || '');
  const [fatherGender, setFatherGender] = useState<'male' | 'female' | 'non-binary'>(data.father?.gender || 'male');
  const [fatherAlive, setFatherAlive] = useState(data.father?.isAlive ?? true);
  
  const [parentsRelationship, setParentsRelationship] = useState<'married' | 'divorced' | 'separated' | 'never-together'>(
    (data.parentsRelationship?.type as any) || 'married'
  );
  
  // Partners state
  const [partners, setPartners] = useState<Array<Partial<PartnerData>>>(data.partners || []);
  
  const handleNext = () => {
    // Save current step data
    switch (currentStep) {
      case 0: // Setup
        updateData({ generations });
        break;
      case 1: // Self
        updateData({
          self: {
            fullName: selfName,
            gender: selfGender,
            isAlive: true,
            birthYear: selfBirthYear ? parseInt(selfBirthYear) : undefined,
          },
        });
        break;
      case 2: // Siblings
        updateData({ siblings: siblings.filter(s => s.fullName) as SiblingData[] });
        break;
      case 3: // Parents
        const motherData: ParentData | undefined = motherName ? {
          fullName: motherName,
          gender: motherGender,
          isAlive: motherAlive,
          relationshipToSelf: 'biological',
        } : undefined;
        
        const fatherData: ParentData | undefined = fatherName ? {
          fullName: fatherName,
          gender: fatherGender,
          isAlive: fatherAlive,
          relationshipToSelf: 'biological',
        } : undefined;
        
        const relationshipData: CoupleRelationshipData | undefined = 
          motherData && fatherData ? { type: parentsRelationship as any } : undefined;
        
        updateData({
          mother: motherData,
          father: fatherData,
          parentsRelationship: relationshipData,
        });
        break;
      case 4: // Partners
        updateData({ partners: partners.filter(p => p.fullName) as PartnerData[] });
        break;
    }
    
    nextStep();
  };
  
  const handleSubmit = async () => {
    try {
      const questionnaireData: any = {
        generations,
        includeChildren: partners.length > 0,
        includePartners: partners.length > 0,
        self: data.self!,
        siblings: data.siblings || [],
        mother: data.mother,
        father: data.father,
        parentsRelationship: data.parentsRelationship,
        partners: data.partners || [],
        otherPeople: [],
      };
      
      const genogram = await createGenogram({
        title,
        generations,
        questionnaireData,
      });
      
      resetQuestionnaire();
      navigate(`/genogram/${genogram.id}`);
    } catch (error) {
      console.error('Failed to create genogram:', error);
    }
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
    <Layout>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1>Create New Genogram</h1>
          <div className={styles.progress}>
            Step {currentStep + 1} of {STEPS.length}: {STEPS[currentStep]}
          </div>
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
              <h2>Basic Setup</h2>
              <Input
                label="Genogram Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="e.g., Smith Family, My Family Tree"
              />
              <Select
                label="Number of Generations"
                value={generations.toString()}
                onChange={(e) => setGenerations(parseInt(e.target.value) as 3 | 4)}
                options={[
                  { value: '3', label: '3 Generations (Parents → You → Children)' },
                  { value: '4', label: '4 Generations (Grandparents → Parents → You → Children)' },
                ]}
              />
            </div>
          )}
          
          {currentStep === 1 && (
            <div className={styles.step}>
              <h2>Your Information</h2>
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
          
          {currentStep === 2 && (
            <div className={styles.step}>
              <h2>Siblings</h2>
              <p className={styles.description}>Add your siblings (leave empty if you're an only child)</p>
              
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
          
          {currentStep === 3 && (
            <div className={styles.step}>
              <h2>Parents</h2>
              
              <div className={styles.personCard}>
                <h4>Mother</h4>
                <Input
                  label="Name"
                  value={motherName}
                  onChange={(e) => setMotherName(e.target.value)}
                  placeholder="Mother's name"
                />
                <label>
                  <input
                    type="checkbox"
                    checked={motherAlive}
                    onChange={(e) => setMotherAlive(e.target.checked)}
                  />
                  {' '}Living
                </label>
              </div>
              
              <div className={styles.personCard}>
                <h4>Father</h4>
                <Input
                  label="Name"
                  value={fatherName}
                  onChange={(e) => setFatherName(e.target.value)}
                  placeholder="Father's name"
                />
                <label>
                  <input
                    type="checkbox"
                    checked={fatherAlive}
                    onChange={(e) => setFatherAlive(e.target.checked)}
                  />
                  {' '}Living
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
          
          {currentStep === 4 && (
            <div className={styles.step}>
              <h2>Partners & Children</h2>
              <p className={styles.description}>Add your partners and their children</p>
              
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
          
          {currentStep === 5 && (
            <div className={styles.step}>
              <h2>Review & Create</h2>
              <div className={styles.review}>
                <p><strong>Title:</strong> {title}</p>
                <p><strong>Generations:</strong> {generations}</p>
                <p><strong>Your Name:</strong> {selfName || 'Not provided'}</p>
                <p><strong>Siblings:</strong> {siblings.filter(s => s.fullName).length}</p>
                <p><strong>Parents:</strong> {[motherName, fatherName].filter(Boolean).join(' & ') || 'None'}</p>
                <p><strong>Partners:</strong> {partners.filter(p => p.fullName).length}</p>
              </div>
            </div>
          )}
          
          <div className={styles.actions}>
            {currentStep > 0 && (
              <Button variant="secondary" onClick={prevStep}>
                Previous
              </Button>
            )}
            
            {currentStep < STEPS.length - 1 ? (
              <Button onClick={handleNext}>
                Next
              </Button>
            ) : (
              <Button onClick={handleSubmit} isLoading={isLoading}>
                Create Genogram
              </Button>
            )}
            
            <Button variant="secondary" onClick={() => navigate('/')}>
              Cancel
            </Button>
          </div>
        </Card>
      </div>
    </Layout>
  );
}
