import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckCircle2, Clock, AlertCircle, FileText } from 'lucide-react';

export default function GovernmentDashboard() {
  const [z83Submissions, setZ83Submissions] = useState<any[]>([
    {
      id: 1,
      candidateName: 'John Doe',
      position: 'Administrative Officer',
      submittedDate: '2026-05-02',
      status: 'pending',
      z83FormUrl: '#',
    },
    {
      id: 2,
      candidateName: 'Jane Smith',
      position: 'Data Analyst',
      submittedDate: '2026-04-30',
      status: 'approved',
      z83FormUrl: '#',
    },
  ]);

  const [selectedSubmission, setSelectedSubmission] = useState<any>(null);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-600" />;
      case 'rejected':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      default:
        return <FileText className="w-5 h-5 text-blue-600" />;
    }
  };

  const getStatusLabel = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const updateSubmissionStatus = (id: number, newStatus: string) => {
    setZ83Submissions(
      z83Submissions.map((sub) =>
        sub.id === id ? { ...sub, status: newStatus } : sub
      )
    );
    setSelectedSubmission(null);
  };

  const pendingCount = z83Submissions.filter((s) => s.status === 'pending').length;
  const approvedCount = z83Submissions.filter((s) => s.status === 'approved').length;
  const rejectedCount = z83Submissions.filter((s) => s.status === 'rejected').length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="container max-w-7xl mx-auto px-4 py-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Government Dashboard</h1>
            <p className="text-muted-foreground mt-1">Review and manage Z83 form submissions</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container max-w-7xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Submissions</p>
                <p className="text-2xl font-bold text-foreground">{z83Submissions.length}</p>
              </div>
              <FileText className="w-8 h-8 text-muted-foreground" />
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Review</p>
                <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Approved</p>
                <p className="text-2xl font-bold text-green-600">{approvedCount}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Rejected</p>
                <p className="text-2xl font-bold text-red-600">{rejectedCount}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
          </Card>
        </div>

        {/* Submissions */}
        <div>
          <h2 className="text-xl font-bold text-foreground mb-4">Z83 Form Submissions</h2>
          <Tabs defaultValue="all" className="w-full">
            <TabsList>
              <TabsTrigger value="all">All ({z83Submissions.length})</TabsTrigger>
              <TabsTrigger value="pending">Pending ({pendingCount})</TabsTrigger>
              <TabsTrigger value="approved">Approved ({approvedCount})</TabsTrigger>
              <TabsTrigger value="rejected">Rejected ({rejectedCount})</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="space-y-4">
              {z83Submissions.map((submission) => (
                <Card key={submission.id} className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        {getStatusIcon(submission.status)}
                        <div>
                          <h3 className="text-lg font-semibold text-foreground">{submission.candidateName}</h3>
                          <p className="text-sm text-muted-foreground">{submission.position}</p>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">
                        Submitted: {new Date(submission.submittedDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-muted text-foreground">
                        {getStatusLabel(submission.status)}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedSubmission(submission)}
                    >
                      View Z83 Form
                    </Button>
                    {submission.status === 'pending' && (
                      <>
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => updateSubmissionStatus(submission.id, 'approved')}
                        >
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => updateSubmissionStatus(submission.id, 'rejected')}
                        >
                          Reject
                        </Button>
                      </>
                    )}
                  </div>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="pending" className="space-y-4">
              {z83Submissions
                .filter((s) => s.status === 'pending')
                .map((submission) => (
                  <Card key={submission.id} className="p-6">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-foreground">{submission.candidateName}</h3>
                        <p className="text-sm text-muted-foreground">{submission.position}</p>
                        <p className="text-xs text-muted-foreground mt-2">
                          Submitted: {new Date(submission.submittedDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedSubmission(submission)}
                      >
                        Review
                      </Button>
                      <Button
                        size="sm"
                        className="bg-green-600 hover:bg-green-700"
                        onClick={() => updateSubmissionStatus(submission.id, 'approved')}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => updateSubmissionStatus(submission.id, 'rejected')}
                      >
                        Reject
                      </Button>
                    </div>
                  </Card>
                ))}
            </TabsContent>

            <TabsContent value="approved" className="space-y-4">
              {z83Submissions
                .filter((s) => s.status === 'approved')
                .map((submission) => (
                  <Card key={submission.id} className="p-6">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className="w-5 h-5 text-green-600" />
                          <div>
                            <h3 className="text-lg font-semibold text-foreground">{submission.candidateName}</h3>
                            <p className="text-sm text-muted-foreground">{submission.position}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
            </TabsContent>

            <TabsContent value="rejected" className="space-y-4">
              {z83Submissions
                .filter((s) => s.status === 'rejected')
                .map((submission) => (
                  <Card key={submission.id} className="p-6">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <AlertCircle className="w-5 h-5 text-red-600" />
                          <div>
                            <h3 className="text-lg font-semibold text-foreground">{submission.candidateName}</h3>
                            <p className="text-sm text-muted-foreground">{submission.position}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
