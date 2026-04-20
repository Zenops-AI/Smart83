import { useState } from "react";
import { Eye, EyeOff, Plus, Trash2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import type {
  Z83Profile,
  IdentityDemographics,
  ContactDetails,
  LanguageProficiency,
  Qualification,
  WorkExperience,
  Reference,
} from "@/types/z83";

interface Z83ProfileEditorProps {
  profile: Z83Profile;
  onUpdate: (profile: Z83Profile) => void;
}

/**
 * Smart83 Z83 Profile Editor Component
 *
 * Design Philosophy: Civic Minimalism
 * - Tab-based organization for each Z83 section
 * - Inline editing with clear save states
 * - ID number masking with reveal toggle
 * - List management for multi-record sections
 * - Real-time completion percentage
 */
export function Z83ProfileEditor({ profile, onUpdate }: Z83ProfileEditorProps) {
  const [showIdNumber, setShowIdNumber] = useState(false);
  const [editingProfile, setEditingProfile] = useState<Z83Profile>(profile);

  const handleIdentityChange = (
    field: keyof IdentityDemographics,
    value: unknown
  ) => {
    setEditingProfile(prev => ({
      ...prev,
      identity: {
        ...prev.identity,
        [field]: value,
      },
    }));
  };

  const handleContactChange = (field: keyof ContactDetails, value: string) => {
    setEditingProfile(prev => ({
      ...prev,
      contact: {
        ...prev.contact,
        [field]: value,
      },
    }));
  };

  const handleAddLanguage = () => {
    const newLanguage: LanguageProficiency = {
      language: "",
      speak: "",
      read: "",
      write: "",
    };
    setEditingProfile(prev => ({
      ...prev,
      languages: [...prev.languages, newLanguage],
    }));
  };

  const handleUpdateLanguage = (
    index: number,
    field: keyof LanguageProficiency,
    value: string
  ) => {
    setEditingProfile(prev => ({
      ...prev,
      languages: prev.languages.map((lang, i) =>
        i === index ? { ...lang, [field]: value } : lang
      ),
    }));
  };

  const handleRemoveLanguage = (index: number) => {
    setEditingProfile(prev => ({
      ...prev,
      languages: prev.languages.filter((_, i) => i !== index),
    }));
  };

  const handleAddQualification = () => {
    const newQual: Qualification = {
      id: `qual-${Date.now()}`,
      institution: "",
      qualification: "",
      yearObtained: "",
    };
    setEditingProfile(prev => ({
      ...prev,
      qualifications: [...prev.qualifications, newQual],
    }));
  };

  const handleUpdateQualification = (
    index: number,
    field: keyof Qualification,
    value: string
  ) => {
    setEditingProfile(prev => ({
      ...prev,
      qualifications: prev.qualifications.map((qual, i) =>
        i === index ? { ...qual, [field]: value } : qual
      ),
    }));
  };

  const handleRemoveQualification = (index: number) => {
    setEditingProfile(prev => ({
      ...prev,
      qualifications: prev.qualifications.filter((_, i) => i !== index),
    }));
  };

  const handleAddWorkExperience = () => {
    const newExp: WorkExperience = {
      id: `exp-${Date.now()}`,
      employerName: "",
      postHeld: "",
      startDate: "",
      endDate: "",
      reasonForLeaving: "",
    };
    setEditingProfile(prev => ({
      ...prev,
      workExperience: [...prev.workExperience, newExp],
    }));
  };

  const handleUpdateWorkExperience = (
    index: number,
    field: keyof WorkExperience,
    value: string
  ) => {
    setEditingProfile(prev => ({
      ...prev,
      workExperience: prev.workExperience.map((exp, i) =>
        i === index ? { ...exp, [field]: value } : exp
      ),
    }));
  };

  const handleRemoveWorkExperience = (index: number) => {
    setEditingProfile(prev => ({
      ...prev,
      workExperience: prev.workExperience.filter((_, i) => i !== index),
    }));
  };

  const handleAddReference = () => {
    const newRef: Reference = {
      id: `ref-${Date.now()}`,
      name: "",
      relationship: "",
      contactNumber: "",
    };
    setEditingProfile(prev => ({
      ...prev,
      references: [...prev.references, newRef],
    }));
  };

  const handleUpdateReference = (
    index: number,
    field: keyof Reference,
    value: string
  ) => {
    setEditingProfile(prev => ({
      ...prev,
      references: prev.references.map((ref, i) =>
        i === index ? { ...ref, [field]: value } : ref
      ),
    }));
  };

  const handleRemoveReference = (index: number) => {
    setEditingProfile(prev => ({
      ...prev,
      references: prev.references.filter((_, i) => i !== index),
    }));
  };

  const handleSave = () => {
    onUpdate(editingProfile);
    toast.success("Profile updated", {
      description: "Your Z83 profile has been saved.",
    });
  };

  const maskIdNumber = (id: string) => {
    if (id.length !== 13) return id;
    return `${id.substring(0, 6)} **** ${id.substring(10)}`;
  };

  return (
    <div className="space-y-6">
      {/* Completion Header */}
      <div className="smart83-card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-serif font-bold text-foreground">
            Z83 Profile
          </h2>
          <span className="text-3xl font-serif font-bold text-primary">
            {editingProfile.completionPercentage}%
          </span>
        </div>
        <div className="w-full bg-secondary rounded-full h-2">
          <div
            className="bg-primary h-2 rounded-full transition-all"
            style={{ width: `${editingProfile.completionPercentage}%` }}
          />
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="identity" className="w-full">
        <TabsList className="grid w-full grid-cols-6 bg-secondary">
          <TabsTrigger value="identity" className="text-xs">
            Identity
          </TabsTrigger>
          <TabsTrigger value="contact" className="text-xs">
            Contact
          </TabsTrigger>
          <TabsTrigger value="languages" className="text-xs">
            Languages
          </TabsTrigger>
          <TabsTrigger value="qualifications" className="text-xs">
            Quals
          </TabsTrigger>
          <TabsTrigger value="experience" className="text-xs">
            Experience
          </TabsTrigger>
          <TabsTrigger value="references" className="text-xs">
            References
          </TabsTrigger>
        </TabsList>

        {/* Section B: Identity */}
        <TabsContent value="identity" className="smart83-card space-y-4">
          <h3 className="font-serif font-bold text-foreground">
            Identity & Demographics
          </h3>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-sans">Surname *</Label>
              <Input
                value={editingProfile.identity.surname}
                onChange={e => handleIdentityChange("surname", e.target.value)}
                placeholder="Your surname"
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-sm font-sans">First Names *</Label>
              <Input
                value={editingProfile.identity.firstNames}
                onChange={e =>
                  handleIdentityChange("firstNames", e.target.value)
                }
                placeholder="Your first names"
                className="mt-1"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-sans">Date of Birth *</Label>
              <Input
                type="date"
                value={editingProfile.identity.dateOfBirth}
                onChange={e =>
                  handleIdentityChange("dateOfBirth", e.target.value)
                }
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-sm font-sans">Gender *</Label>
              <Select
                value={editingProfile.identity.gender}
                onValueChange={value => handleIdentityChange("gender", value)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* ID Number with Masking */}
          <div>
            <Label className="text-sm font-sans">ID Number (13 digits) *</Label>
            <div className="flex gap-2 mt-1">
              <Input
                type={showIdNumber ? "text" : "password"}
                value={editingProfile.identity.identityNumber}
                onChange={e =>
                  handleIdentityChange("identityNumber", e.target.value)
                }
                placeholder="YYMMDDGGGGGCC"
                maxLength={13}
                className="flex-1"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowIdNumber(!showIdNumber)}
                className="px-3"
              >
                {showIdNumber ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {showIdNumber
                ? editingProfile.identity.identityNumber
                : maskIdNumber(editingProfile.identity.identityNumber)}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-sans">Race *</Label>
              <Select
                value={editingProfile.identity.race}
                onValueChange={value => handleIdentityChange("race", value)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select race" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="African">African</SelectItem>
                  <SelectItem value="Coloured">Coloured</SelectItem>
                  <SelectItem value="Indian">Indian</SelectItem>
                  <SelectItem value="White">White</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm font-sans">SA Citizenship *</Label>
              <div className="flex items-center gap-2 mt-2">
                <Checkbox
                  checked={editingProfile.identity.saCitizenship}
                  onCheckedChange={checked =>
                    handleIdentityChange("saCitizenship", checked)
                  }
                />
                <span className="text-sm">Yes, I am an SA Citizen</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <Checkbox
                checked={editingProfile.identity.disabilityStatus}
                onCheckedChange={checked =>
                  handleIdentityChange("disabilityStatus", checked)
                }
              />
              <Label className="text-sm font-sans">Disability Status</Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                checked={editingProfile.identity.criminalRecord}
                onCheckedChange={checked =>
                  handleIdentityChange("criminalRecord", checked)
                }
              />
              <Label className="text-sm font-sans">Criminal Record</Label>
            </div>
          </div>
        </TabsContent>

        {/* Section C: Contact */}
        <TabsContent value="contact" className="smart83-card space-y-4">
          <h3 className="font-serif font-bold text-foreground">
            Contact Details
          </h3>

          <div>
            <Label className="text-sm font-sans">
              Preferred Contact Method *
            </Label>
            <Select
              value={editingProfile.contact.preferredMethod}
              onValueChange={value =>
                handleContactChange("preferredMethod", value)
              }
            >
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Email">Email</SelectItem>
                <SelectItem value="Telephone">Telephone</SelectItem>
                <SelectItem value="Post">Post</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-sm font-sans">Email Address *</Label>
            <Input
              type="email"
              value={editingProfile.contact.emailAddress}
              onChange={e =>
                handleContactChange("emailAddress", e.target.value)
              }
              placeholder="your.email@example.com"
              className="mt-1"
            />
          </div>

          <div>
            <Label className="text-sm font-sans">Contact Number *</Label>
            <Input
              value={editingProfile.contact.contactNumber}
              onChange={e =>
                handleContactChange("contactNumber", e.target.value)
              }
              placeholder="+27 XX XXX XXXX"
              className="mt-1"
            />
          </div>

          <div>
            <Label className="text-sm font-sans">Postal Address</Label>
            <Input
              value={editingProfile.contact.postalAddress}
              onChange={e =>
                handleContactChange("postalAddress", e.target.value)
              }
              placeholder="Street address, City, Postal code"
              className="mt-1"
            />
          </div>
        </TabsContent>

        {/* Section D: Languages */}
        <TabsContent value="languages" className="smart83-card space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-serif font-bold text-foreground">
              Language Proficiency
            </h3>
            <Button
              variant="outline"
              size="sm"
              onClick={handleAddLanguage}
              className="font-sans"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Language
            </Button>
          </div>

          {editingProfile.languages.map((lang, index) => (
            <div
              key={index}
              className="border border-border rounded-md p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <Input
                  value={lang.language}
                  onChange={e =>
                    handleUpdateLanguage(index, "language", e.target.value)
                  }
                  placeholder="Language name (e.g., isiZulu, English)"
                  className="flex-1"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveLanguage(index)}
                  className="ml-2"
                >
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <Select
                  value={lang.speak}
                  onValueChange={value =>
                    handleUpdateLanguage(index, "speak", value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Speak" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Good">Good</SelectItem>
                    <SelectItem value="Fair">Fair</SelectItem>
                    <SelectItem value="Poor">Poor</SelectItem>
                  </SelectContent>
                </Select>
                <Select
                  value={lang.read}
                  onValueChange={value =>
                    handleUpdateLanguage(index, "read", value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Read" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Good">Good</SelectItem>
                    <SelectItem value="Fair">Fair</SelectItem>
                    <SelectItem value="Poor">Poor</SelectItem>
                  </SelectContent>
                </Select>
                <Select
                  value={lang.write}
                  onValueChange={value =>
                    handleUpdateLanguage(index, "write", value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Write" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Good">Good</SelectItem>
                    <SelectItem value="Fair">Fair</SelectItem>
                    <SelectItem value="Poor">Poor</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          ))}
        </TabsContent>

        {/* Section E: Qualifications */}
        <TabsContent value="qualifications" className="smart83-card space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-serif font-bold text-foreground">
              Qualifications
            </h3>
            <Button
              variant="outline"
              size="sm"
              onClick={handleAddQualification}
              className="font-sans"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Qualification
            </Button>
          </div>

          {editingProfile.qualifications.map((qual, index) => (
            <div
              key={qual.id}
              className="border border-border rounded-md p-4 space-y-3"
            >
              <div className="flex items-center gap-2">
                <Input
                  value={qual.institution}
                  onChange={e =>
                    handleUpdateQualification(
                      index,
                      "institution",
                      e.target.value
                    )
                  }
                  placeholder="Institution name"
                  className="flex-1"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveQualification(index)}
                >
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Input
                  value={qual.qualification}
                  onChange={e =>
                    handleUpdateQualification(
                      index,
                      "qualification",
                      e.target.value
                    )
                  }
                  placeholder="Qualification (e.g., BSc Computer Science)"
                />
                <Input
                  type="number"
                  value={qual.yearObtained}
                  onChange={e =>
                    handleUpdateQualification(
                      index,
                      "yearObtained",
                      e.target.value
                    )
                  }
                  placeholder="Year (YYYY)"
                  min="1950"
                  max={new Date().getFullYear()}
                />
              </div>
            </div>
          ))}
        </TabsContent>

        {/* Section F: Work Experience */}
        <TabsContent value="experience" className="smart83-card space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-serif font-bold text-foreground">
              Work Experience
            </h3>
            <Button
              variant="outline"
              size="sm"
              onClick={handleAddWorkExperience}
              className="font-sans"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Experience
            </Button>
          </div>

          {editingProfile.workExperience.map((exp, index) => (
            <div
              key={exp.id}
              className="border border-border rounded-md p-4 space-y-3"
            >
              <div className="flex items-center gap-2">
                <Input
                  value={exp.employerName}
                  onChange={e =>
                    handleUpdateWorkExperience(
                      index,
                      "employerName",
                      e.target.value
                    )
                  }
                  placeholder="Employer name"
                  className="flex-1"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveWorkExperience(index)}
                >
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>

              <Input
                value={exp.postHeld}
                onChange={e =>
                  handleUpdateWorkExperience(index, "postHeld", e.target.value)
                }
                placeholder="Job title"
              />

              <div className="grid grid-cols-3 gap-2">
                <Input
                  value={exp.startDate}
                  onChange={e =>
                    handleUpdateWorkExperience(
                      index,
                      "startDate",
                      e.target.value
                    )
                  }
                  placeholder="Start (MM/YYYY)"
                />
                <Input
                  value={exp.endDate}
                  onChange={e =>
                    handleUpdateWorkExperience(index, "endDate", e.target.value)
                  }
                  placeholder="End (MM/YYYY or Current)"
                />
                <Input
                  value={exp.reasonForLeaving}
                  onChange={e =>
                    handleUpdateWorkExperience(
                      index,
                      "reasonForLeaving",
                      e.target.value
                    )
                  }
                  placeholder="Reason for leaving"
                />
              </div>
            </div>
          ))}
        </TabsContent>

        {/* Section G: References */}
        <TabsContent value="references" className="smart83-card space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-serif font-bold text-foreground">References</h3>
            <Button
              variant="outline"
              size="sm"
              onClick={handleAddReference}
              className="font-sans"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Reference
            </Button>
          </div>

          {editingProfile.references.map((ref, index) => (
            <div
              key={ref.id}
              className="border border-border rounded-md p-4 space-y-3"
            >
              <div className="flex items-center gap-2">
                <Input
                  value={ref.name}
                  onChange={e =>
                    handleUpdateReference(index, "name", e.target.value)
                  }
                  placeholder="Reference name"
                  className="flex-1"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveReference(index)}
                >
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Input
                  value={ref.relationship}
                  onChange={e =>
                    handleUpdateReference(index, "relationship", e.target.value)
                  }
                  placeholder="Relationship (e.g., Former Manager)"
                />
                <Input
                  value={ref.contactNumber}
                  onChange={e =>
                    handleUpdateReference(
                      index,
                      "contactNumber",
                      e.target.value
                    )
                  }
                  placeholder="Contact number"
                />
              </div>
            </div>
          ))}
        </TabsContent>
      </Tabs>

      {/* Save Button */}
      <div className="flex gap-2">
        <Button
          variant="default"
          onClick={handleSave}
          className="flex-1 font-sans"
        >
          <CheckCircle2 className="w-4 h-4 mr-2" />
          Save Profile
        </Button>
      </div>
    </div>
  );
}
