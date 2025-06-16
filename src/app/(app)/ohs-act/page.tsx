
"use client";
import React from 'react';
import { PageHeader } from '@/components/common/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Link as LinkIcon, BookOpenCheck, Gavel, AlertTriangle, Users, HardHat } from 'lucide-react';

const OhsActPage = () => {
  // Mock data for accordion sections
  const actSections = [
    {
      id: 'section1',
      title: 'Section 8: General Duties of Employers to their Employees',
      icon: Users,
      content: 'Employers must provide and maintain a work environment that is safe and without risk to the health of employees. This includes providing necessary information, instruction, training, and supervision.',
    },
    {
      id: 'section2',
      title: 'Section 14: General Duties of Employees at Work',
      icon: Users,
      content: 'Employees must take reasonable care for their own health and safety and that of others who may be affected by their acts or omissions. They must cooperate with employers to comply with OHS Act requirements.',
    },
    {
      id: 'section3',
      title: 'Construction Regulations, 2014',
      icon: HardHat,
      content: 'Specific regulations pertaining to construction work, including duties of clients, designers, principal contractors, and contractors. Covers aspects like fall protection, excavation work, scaffolding, and more.',
    },
    {
      id: 'section4',
      title: 'Section 24: Reporting of Incidents',
      icon: AlertTriangle,
      content: 'Mandates the reporting of certain incidents to the Department of Labour, including those resulting in death, serious injury, or major hazardous occurrences.',
    },
    {
      id: 'section5',
      title: 'General Safety Regulations',
      icon: Gavel,
      content: 'Covers a wide range of general safety requirements such as first aid, personal protective equipment (PPE), illumination, ventilation, and housekeeping.',
    },
  ];

  return (
    <div>
      <PageHeader
        title="OHS Act & Regulations Hub"
        description="Access key information and resources related to the Occupational Health and Safety Act and its regulations."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center">
                <BookOpenCheck className="mr-3 h-6 w-6 text-primary" />
                Understanding the OHS Act
              </CardTitle>
              <CardDescription>
                The Occupational Health and Safety Act 85 of 1993 aims to provide for the health and safety of persons at work and for the health and safety of persons in connection with the use of plant and machinery.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                This section provides a quick reference to some commonly accessed parts of the Act and its associated regulations. For complete and legally binding information, always refer to the official government gazettes and consolidated Act.
              </p>
              <Button variant="outline" asChild>
                <a href="https://www.gov.za/documents/occupational-health-and-safety-act" target="_blank" rel="noopener noreferrer">
                  <LinkIcon className="mr-2 h-4 w-4" /> View Full OHS Act (gov.za)
                </a>
              </Button>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Key Sections & Summaries</CardTitle>
              <CardDescription>
                Expand the sections below for brief summaries. This is not exhaustive.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                {actSections.map((section) => (
                  <AccordionItem value={section.id} key={section.id}>
                    <AccordionTrigger>
                      <div className="flex items-center">
                        <section.icon className="mr-2 h-5 w-5 text-primary/80" />
                        {section.title}
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground">
                      {section.content}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Search Act (Mock)</CardTitle>
              <CardDescription>
                Simulated search functionality.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex w-full items-center space-x-2">
                <Input type="search" placeholder="e.g., 'fall protection'" />
                <Button type="submit" size="icon" variant="outline">
                  <Search className="h-4 w-4" />
                  <span className="sr-only">Search</span>
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                In a live version, this would search the Act content.
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Quick Links & Resources</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="link" className="p-0 h-auto justify-start text-primary" asChild>
                <a href="#" onClick={(e) => e.preventDefault()}>Construction Regulations, 2014 (Full Text)</a>
              </Button>
              <Button variant="link" className="p-0 h-auto justify-start text-primary" asChild>
                <a href="#" onClick={(e) => e.preventDefault()}>General Safety Regulations (Full Text)</a>
              </Button>
              <Button variant="link" className="p-0 h-auto justify-start text-primary" asChild>
                <a href="#" onClick={(e) => e.preventDefault()}>Department of Employment and Labour</a>
              </Button>
              <Button variant="link" className="p-0 h-auto justify-start text-primary" asChild>
                <a href="#" onClick={(e) => e.preventDefault()}>Guidance Notes & Interpretations (Mock)</a>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default OhsActPage;
