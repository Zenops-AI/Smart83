import {
  HelpCircle,
  MessageSquare,
  Mail,
  Phone,
  ChevronDown,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useState } from "react";

/**
 * Support & Help Page
 *
 * Design Philosophy: Civic Minimalism
 * - Clear FAQ organization
 * - Multiple support channels
 * - Self-service first approach
 * - Accessible contact information
 */
export default function SupportHelp() {
  const [searchQuery, setSearchQuery] = useState("");

  const faqs = [
    {
      category: "Getting Started",
      items: [
        {
          question: "How do I create an account?",
          answer:
            'Visit the Smart83 homepage and click "Sign Up". You\'ll need a valid email address and South African ID number. Follow the verification steps to complete your registration.',
        },
        {
          question: "What is the Z83 form?",
          answer:
            "The Z83 is the standard application form for government positions in South Africa. Smart83 helps you fill it out accurately and submit it to multiple positions at once.",
        },
        {
          question: "Do I need to complete my profile before applying?",
          answer:
            "We recommend completing your profile to 100% before applying to jobs. This ensures your applications are complete and increases your chances of success.",
        },
      ],
    },
    {
      category: "Job Discovery",
      items: [
        {
          question: "How do I filter jobs by location?",
          answer:
            "Use the Filters panel in the sidebar. Select your preferred locations and salary range. Your filters are saved automatically for future sessions.",
        },
        {
          question: 'What does "Z83 Required" mean?',
          answer:
            "This indicates that the position requires a completed Z83 form as part of the application. Smart83 makes this easy by auto-filling your profile data.",
        },
        {
          question: "Can I save jobs for later?",
          answer:
            'Yes! Tap the heart icon on any job card to save it. Saved jobs appear in the "Saved Jobs" section in your sidebar.',
        },
        {
          question: "How often are new jobs added?",
          answer:
            "New government positions are added daily from official sources. Check back regularly or enable notifications to stay updated.",
        },
      ],
    },
    {
      category: "Applications",
      items: [
        {
          question: "How do I track my applications?",
          answer:
            'Go to "My Applications" in the sidebar to see all your submitted applications and their current status.',
        },
        {
          question: 'What does "Submitted" status mean?',
          answer:
            '"Submitted" means your application has been sent to the employer. The status will update as the employer reviews it.',
        },
        {
          question: "Can I withdraw an application?",
          answer:
            'Yes, you can withdraw applications that are still in "Submitted" or "Viewed" status. Go to the application details and click "Withdraw".',
        },
        {
          question: "How long does it take to hear back?",
          answer:
            "Response times vary by employer, but government positions typically take 2-4 weeks. You'll receive notifications when there are updates.",
        },
      ],
    },
    {
      category: "Profile & Documents",
      items: [
        {
          question: "What documents do I need to upload?",
          answer:
            "Essential documents include: ID copy, qualifications/certificates, work experience letters, and references. Some positions may require additional documents.",
        },
        {
          question: "How do I update my profile?",
          answer:
            'Go to "My Profile & Documents" in the sidebar. You can edit any section and upload new documents. Changes are saved automatically.',
        },
        {
          question: "What if my document expires?",
          answer:
            "Smart83 will notify you when documents are expiring soon. Update them before they expire to avoid application rejections.",
        },
        {
          question: "Is my personal information secure?",
          answer:
            "Yes. Your data is encrypted and protected under POPIA (Protection of Personal Information Act). We never share your information without permission.",
        },
      ],
    },
    {
      category: "Technical Issues",
      items: [
        {
          question: "The app is running slowly. What can I do?",
          answer:
            "Try: 1) Clear your browser cache, 2) Close other tabs/apps, 3) Check your internet connection, 4) Restart the app.",
        },
        {
          question: "I'm having trouble uploading documents.",
          answer:
            "Make sure your file is under 10MB and in a supported format (PDF, JPG, PNG). Try a different browser if the issue persists.",
        },
        {
          question: "The app works offline, but my changes aren't syncing.",
          answer:
            "Smart83 automatically syncs when you're back online. Check your connection and wait a few moments. You can also manually refresh.",
        },
        {
          question: "I forgot my password. How do I reset it?",
          answer:
            'Click "Forgot Password" on the login page. Enter your email and follow the reset link sent to your inbox.',
        },
      ],
    },
  ];

  const filteredFaqs = faqs
    .map(category => ({
      ...category,
      items: category.items.filter(
        item =>
          item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.answer.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    }))
    .filter(category => category.items.length > 0);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border p-8">
        <div className="max-w-4xl">
          <div className="flex items-center gap-3 mb-2">
            <HelpCircle className="w-6 h-6 text-primary" />
            <h1 className="text-3xl font-serif font-bold text-foreground">
              Support & Help
            </h1>
          </div>
          <p className="text-muted-foreground">
            Find answers to common questions and get support
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="p-8">
        <div className="max-w-4xl space-y-8">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search FAQs..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* FAQs */}
          {filteredFaqs.length > 0 ? (
            <div className="space-y-8">
              {filteredFaqs.map(category => (
                <section key={category.category} className="space-y-4">
                  <h2 className="text-lg font-serif font-bold text-foreground">
                    {category.category}
                  </h2>
                  <Card className="overflow-hidden">
                    <Accordion type="single" collapsible className="w-full">
                      {category.items.map((item, index) => (
                        <AccordionItem
                          key={index}
                          value={`${category.category}-${index}`}
                          className="border-b border-border last:border-0"
                        >
                          <AccordionTrigger className="px-6 py-4 hover:bg-secondary transition-colors">
                            <span className="text-left font-sans font-medium text-foreground">
                              {item.question}
                            </span>
                          </AccordionTrigger>
                          <AccordionContent className="px-6 py-4 bg-secondary/30 text-sm text-muted-foreground">
                            {item.answer}
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </Card>
                </section>
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground mb-4">
                No FAQs match your search. Try different keywords.
              </p>
              <Button variant="outline" onClick={() => setSearchQuery("")}>
                Clear Search
              </Button>
            </Card>
          )}

          {/* Contact Support */}
          <section className="space-y-4 pt-8 border-t border-border">
            <div>
              <h2 className="text-xl font-serif font-bold text-foreground mb-2">
                Still Need Help?
              </h2>
              <p className="text-sm text-muted-foreground">
                Contact our support team through multiple channels
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Email Support */}
              <Card className="p-6 space-y-3">
                <div className="flex items-center gap-2">
                  <Mail className="w-5 h-5 text-primary" />
                  <h3 className="font-sans font-medium text-foreground">
                    Email
                  </h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  Response within 24 hours
                </p>
                <Button variant="outline" size="sm" className="w-full">
                  support@smart83.co.za
                </Button>
              </Card>

              {/* Live Chat */}
              <Card className="p-6 space-y-3">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-primary" />
                  <h3 className="font-sans font-medium text-foreground">
                    Live Chat
                  </h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  Available Mon-Fri, 9am-5pm SAST
                </p>
                <Button variant="outline" size="sm" className="w-full">
                  Start Chat
                </Button>
              </Card>

              {/* Phone Support */}
              <Card className="p-6 space-y-3">
                <div className="flex items-center gap-2">
                  <Phone className="w-5 h-5 text-primary" />
                  <h3 className="font-sans font-medium text-foreground">
                    Phone
                  </h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  +27 (0)10 XXX XXXX
                </p>
                <Button variant="outline" size="sm" className="w-full">
                  Call Us
                </Button>
              </Card>
            </div>
          </section>

          {/* Report a Problem */}
          <section className="space-y-4 pt-8 border-t border-border">
            <div>
              <h2 className="text-xl font-serif font-bold text-foreground mb-2">
                Report a Problem
              </h2>
              <p className="text-sm text-muted-foreground">
                Help us improve by reporting bugs or suggesting features
              </p>
            </div>

            <Card className="p-6 space-y-4">
              <p className="text-sm text-muted-foreground">
                Found a bug or have a feature suggestion? We'd love to hear from
                you.
              </p>
              <Button className="w-full">Report Issue</Button>
            </Card>
          </section>

          {/* Community */}
          <section className="space-y-4 pt-8 border-t border-border">
            <div>
              <h2 className="text-xl font-serif font-bold text-foreground mb-2">
                Community
              </h2>
              <p className="text-sm text-muted-foreground">
                Connect with other job seekers and share experiences
              </p>
            </div>

            <Card className="p-6 space-y-4">
              <p className="text-sm text-muted-foreground">
                Join our community forum to ask questions, share tips, and
                connect with other users.
              </p>
              <Button variant="outline" className="w-full">
                Visit Community Forum
              </Button>
            </Card>
          </section>
        </div>
      </div>
    </div>
  );
}
