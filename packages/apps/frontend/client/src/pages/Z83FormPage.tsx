/**
 * Z83FormPage Component
 * Displays Z83 form with sections and PDF export
 */

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Download, Eye, FileText } from 'lucide-react';

export function Z83FormPage() {
  const [formData, setFormData] = useState({
    surname: 'Doe',
    firstName: 'John',
    dateOfBirth: '1990-01-15',
    idNumber: '9001150123456',
    race: 'Not Specified',
    gender: 'Not Specified',
    disabilityStatus: false,
    citizenship: true,
    workPermit: false,
    criminalRecord: false,
    dismissalStatus: false,
    contactNumber: '+27 123 456 7890',
    email: 'john@example.com',
    postalAddress: '123 Main Street, Cape Town, 8000',
    languages: ['English', 'Afrikaans'],
  });

  const [showPreview, setShowPreview] = useState(false);

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleDownloadPDF = () => {
    // Mock PDF download
    alert('PDF download initiated. In production, this would generate a real Z83 form PDF.');
  };

  if (showPreview) {
    return (
      <div className="min-h-screen bg-white p-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6 flex gap-3">
            <Button
              onClick={() => setShowPreview(false)}
              variant="outline"
            >
              Back to Edit
            </Button>
            <Button
              onClick={handleDownloadPDF}
              className="bg-amber-600 hover:bg-amber-700 text-white"
            >
              <Download className="mr-2 h-4 w-4" />
              Download PDF
            </Button>
          </div>

          {/* Z83 Form Preview */}
          <div className="border-2 border-slate-300 p-8 bg-white">
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold">Z83 - APPLICATION FOR EMPLOYMENT IN THE PUBLIC SERVICE</h1>
              <p className="text-sm text-slate-600 mt-2">Department of Public Service and Administration</p>
            </div>

            {/* Section A: Personal Information */}
            <div className="mb-8">
              <h2 className="text-lg font-bold border-b-2 border-slate-300 pb-2 mb-4">SECTION A: PERSONAL INFORMATION</h2>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="font-semibold">Surname:</p>
                  <p className="border-b border-slate-400 py-1">{formData.surname}</p>
                </div>
                <div>
                  <p className="font-semibold">First Name(s):</p>
                  <p className="border-b border-slate-400 py-1">{formData.firstName}</p>
                </div>
                <div>
                  <p className="font-semibold">Date of Birth:</p>
                  <p className="border-b border-slate-400 py-1">{formData.dateOfBirth}</p>
                </div>
                <div>
                  <p className="font-semibold">ID Number:</p>
                  <p className="border-b border-slate-400 py-1">{formData.idNumber}</p>
                </div>
              </div>
            </div>

            {/* Section B: Contact Information */}
            <div className="mb-8">
              <h2 className="text-lg font-bold border-b-2 border-slate-300 pb-2 mb-4">SECTION B: CONTACT INFORMATION</h2>
              <div className="grid grid-cols-1 gap-4 text-sm">
                <div>
                  <p className="font-semibold">Contact Number:</p>
                  <p className="border-b border-slate-400 py-1">{formData.contactNumber}</p>
                </div>
                <div>
                  <p className="font-semibold">Email Address:</p>
                  <p className="border-b border-slate-400 py-1">{formData.email}</p>
                </div>
                <div>
                  <p className="font-semibold">Postal Address:</p>
                  <p className="border-b border-slate-400 py-1">{formData.postalAddress}</p>
                </div>
              </div>
            </div>

            {/* Section H: Declaration */}
            <div className="mb-8">
              <h2 className="text-lg font-bold border-b-2 border-slate-300 pb-2 mb-4">SECTION H: DECLARATION</h2>
              <p className="text-sm mb-4">
                I hereby declare that the information provided in this form is true and correct to the best of my knowledge.
              </p>
              <div className="flex gap-8 text-sm">
                <div>
                  <p className="font-semibold">Signature: ___________________</p>
                  <p className="text-xs text-slate-600">Applicant</p>
                </div>
                <div>
                  <p className="font-semibold">Date: ___________________</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Z83 Form</h1>
            <p className="text-slate-600">Application for Employment in the Public Service</p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => setShowPreview(true)}
              variant="outline"
            >
              <Eye className="mr-2 h-4 w-4" />
              Preview
            </Button>
            <Button
              onClick={handleDownloadPDF}
              className="bg-amber-600 hover:bg-amber-700 text-white"
            >
              <Download className="mr-2 h-4 w-4" />
              Download
            </Button>
          </div>
        </div>

        {/* Form Tabs */}
        <Tabs defaultValue="personal" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="personal">Personal Info</TabsTrigger>
            <TabsTrigger value="contact">Contact</TabsTrigger>
            <TabsTrigger value="declaration">Declaration</TabsTrigger>
          </TabsList>

          {/* Personal Information */}
          <TabsContent value="personal">
            <Card className="p-6">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Personal Information</h2>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Surname *</label>
                    <Input
                      value={formData.surname}
                      onChange={(e) => handleInputChange('surname', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">First Name(s) *</label>
                    <Input
                      value={formData.firstName}
                      onChange={(e) => handleInputChange('firstName', e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Date of Birth *</label>
                    <Input
                      type="date"
                      value={formData.dateOfBirth}
                      onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">ID Number *</label>
                    <Input
                      value={formData.idNumber}
                      onChange={(e) => handleInputChange('idNumber', e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Race</label>
                    <Input
                      value={formData.race}
                      onChange={(e) => handleInputChange('race', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Gender</label>
                    <Input
                      value={formData.gender}
                      onChange={(e) => handleInputChange('gender', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Contact Information */}
          <TabsContent value="contact">
            <Card className="p-6">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Contact Information</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Contact Number *</label>
                  <Input
                    type="tel"
                    value={formData.contactNumber}
                    onChange={(e) => handleInputChange('contactNumber', e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email Address *</label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Postal Address</label>
                  <Textarea
                    value={formData.postalAddress}
                    onChange={(e) => handleInputChange('postalAddress', e.target.value)}
                    rows={4}
                  />
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Declaration */}
          <TabsContent value="declaration">
            <Card className="p-6">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Declaration</h2>
              <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg mb-6">
                <p className="text-sm text-blue-900">
                  I hereby declare that the information provided in this form is true and correct to the best of my
                  knowledge. I understand that any false information may result in disqualification or dismissal.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.criminalRecord}
                      onChange={(e) => handleInputChange('criminalRecord', e.target.checked)}
                    />
                    <span className="text-sm font-medium text-slate-700">
                      I have a criminal record
                    </span>
                  </label>
                </div>

                <div>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.dismissalStatus}
                      onChange={(e) => handleInputChange('dismissalStatus', e.target.checked)}
                    />
                    <span className="text-sm font-medium text-slate-700">
                      I have been dismissed from public service
                    </span>
                  </label>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Info Card */}
        <Card className="mt-8 p-6 bg-blue-50 border-blue-200">
          <h3 className="font-semibold text-blue-900 mb-2">ℹ️ Important Information</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• The Z83 form is required for all government job applications</li>
            <li>• Ensure all information is accurate and complete</li>
            <li>• You can save and download your form as a PDF</li>
            <li>• Keep a copy for your records</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}

export default Z83FormPage;
