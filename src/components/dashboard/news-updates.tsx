
"use client";
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Newspaper, Globe, Dot } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const companyNews = [
    {
        id: 'cn1',
        title: 'RAK-Site Safety Services Recognized as a Leader in Digital Safety Compliance',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
        content: 'Industry analysts have praised our platform for its innovative approach to streamlining safety file management and its significant impact on improving worksite safety standards.'
    },
    {
        id: 'cn2',
        title: 'New AI Auditing Feature Rolls Out, Promising Faster Reviews',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7),
        content: 'Our groundbreaking AI Auto-Auditing tool is now live for all auditor accounts, designed to reduce review times by up to 40% and ensure unparalleled consistency.'
    },
    {
        id: 'cn3',
        title: 'Quarterly Safety Report: A 15% Reduction in On-site Incidents Recorded',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14),
        content: 'Data aggregated from clients using our platform shows a significant 15% decrease in reported near-misses and minor incidents over the last quarter.'
    },
];

const worldNews = [
    {
        id: 'wn1',
        title: 'World Congress on Safety and Health at Work 2024 Concludes in Sydney',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5),
        content: 'The 23rd World Congress concluded with a new declaration focusing on resilient and equitable OHS systems, with key takeaways on prevention culture and social dialogue.'
    },
    {
        id: 'wn2',
        title: 'New ISO 45001 Standards Update Focuses on Mental Health',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10),
        content: 'The latest addendum to ISO 45001 provides guidance for organizations on managing psychosocial risks and promoting mental well-being in the workplace.'
    },
    {
        id: 'wn3',
        title: 'Global Report Highlights Rise of Wearable Technology for Worker Safety',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 18),
        content: 'A new study indicates a 25% year-over-year adoption of wearable devices that monitor worker vitals, detect falls, and provide real-time hazard alerts.'
    },
];


export function NewsUpdates() {
  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>News &amp; Updates</CardTitle>
        <CardDescription>Stay informed with the latest company announcements and global OHS news.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="company" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="company">
              <Newspaper className="mr-2 h-4 w-4" /> Company News
            </TabsTrigger>
            <TabsTrigger value="world">
              <Globe className="mr-2 h-4 w-4" /> Global OHS News
            </TabsTrigger>
          </TabsList>
          <TabsContent value="company" className="mt-4">
            <div className="space-y-6">
              {companyNews.map((item) => (
                <div key={item.id} className="flex flex-col sm:flex-row sm:items-start gap-4 p-4 border rounded-lg bg-card-foreground/10 hover:shadow-md transition-shadow">
                  <div className="hidden sm:block mt-1">
                     <Newspaper className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-foreground">{item.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{item.content}</p>
                    <p className="text-xs text-muted-foreground/80 mt-2">{formatDistanceToNow(item.timestamp, { addSuffix: true })}</p>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
          <TabsContent value="world" className="mt-4">
             <div className="space-y-6">
              {worldNews.map((item) => (
                <div key={item.id} className="flex flex-col sm:flex-row sm:items-start gap-4 p-4 border rounded-lg bg-card-foreground/10 hover:shadow-md transition-shadow">
                  <div className="hidden sm:block mt-1">
                     <Globe className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-foreground">{item.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{item.content}</p>
                     <p className="text-xs text-muted-foreground/80 mt-2">{formatDistanceToNow(item.timestamp, { addSuffix: true })}</p>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

    