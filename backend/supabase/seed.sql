-- ============================================================================
-- A-list Admission Consultation Portal — Optional Sample Data (Seed)
-- Run this script ONLY if you want the 5 demo students & 2 welcome announcements
-- for testing. Skip this script if you want a completely blank database.
-- ============================================================================

insert into public.students (
  id, first_name, family_name, nickname, school, cycle,
  programmes_enrolled, status, exited, avatar, next_appt_date, next_appt_time,
  portfolio_1, portfolio_2, portfolio_3, portfolio_6, portfolio_7, portfolio_8, plan_c,
  admission_stage, admission_outcomes, notes, progress_status,
  programme_a_details, programme_c_details, academic_records, exam_results, activities, consults,
  monthly_summary, monthly_sent
) values
(
  '6000242414', 'Ramanan', 'Thepcharoen', 'Nong Koom', 'Triam Udom Suksa School', 'TCAS 70',
  array['Programme A', 'Programme B'], 'on_plan', false, '🐶', '2026-12-13', '15:00 - 16:30',
  'Med CU', 'Med SI', 'Med RA (MD)', 'Med TU', 'Med KKU', 'Dent CU', 'Med RSU',
  'applied',
  '{"submittedPortfolios":["Med CU","Med SI"],"interviewOffers":[],"offersGiven":[],"finalSelection":"","isAllDone":false}'::jsonb,
  'Strong biomedical research portfolio. Parents fully support both MD Portfolio and international medical tracks.',
  '{"academics":"on_target","IELTS":"on_target","TBAT":"preparing","CU-AAT":"na","AKAT":"not_started","UCAT":"na"}'::jsonb,
  '{
    "projects": [
      {
        "id": "proj-koom-1",
        "coaches": ["P''Putt", "P''Tako"],
        "projectTitle": "AI-Assisted Early Screening of Diabetic Retinopathy Using Portable Fundus Imaging",
        "projectSummary": "Developed and validated a lightweight convolutional neural network model trained on open-source retinal datasets to assist primary care nurses in identifying early-stage diabetic retinopathy.",
        "startDate": "2026-06-15",
        "isFinished": false,
        "progressPct": 85,
        "lastMeetingDate": "2026-12-04",
        "latestUpdate": "Finalised conference slide deck and sensitivity-specificity table ahead of international oral presentation.",
        "progressUpdates": [
          {
            "id": "upd-koom-3",
            "date": "2026-12-04",
            "progressPct": 85,
            "note": "Finalised conference slide deck and sensitivity-specificity table ahead of international oral presentation."
          },
          {
            "id": "upd-koom-2",
            "date": "2026-11-12",
            "progressPct": 70,
            "note": "Completed model validation on 500 fundus images (92.4% sensitivity) and drafted manuscript results section."
          },
          {
            "id": "upd-koom-1",
            "date": "2026-09-20",
            "progressPct": 30,
            "note": "Approved research protocol and dataset preprocessing pipeline with P''Putt and P''Tako."
          }
        ],
        "achievements": [
          {
            "id": "pa-ach-1",
            "eventType": "International Conference",
            "awardCategory": "Best Oral Presentation",
            "eventNote": "Asia-Pacific Medical Student Research Symposium 2026"
          },
          {
            "id": "pa-ach-2",
            "eventType": "National Competition",
            "awardCategory": "Silver Medal / 2nd Prize",
            "eventNote": "National Youth Science & Innovation Fair"
          }
        ],
        "images": []
      }
    ]
  }'::jsonb,
  '{"meetingDate":"","nextMeetingDate":"","meetingActivities":"","strengths":"","areasOfImprovement":"","sessionHistory":[]}'::jsonb,
  '[
    {
      "id": "ac-1",
      "system": "4.00 Grading System",
      "term": "Grade 10 - Grade 11 (4 Semesters)",
      "dateTaken": "2026-10",
      "overallScore": "3.96",
      "subjects": [
        {"name": "Biology", "grade": "4.00"},
        {"name": "Chemistry", "grade": "4.00"},
        {"name": "Physics", "grade": "3.50"},
        {"name": "Mathematics", "grade": "4.00"}
      ],
      "details": "Biology: 4.00 · Chemistry: 4.00 · Physics: 3.50 · Mathematics: 4.00"
    },
    {
      "id": "ac-2",
      "system": "AP (Advanced Placement)",
      "term": "May 2026 Session",
      "dateTaken": "2026-05",
      "overallScore": "Bio: 5, Chem: 5, Phys: 5, Calc: 5",
      "subjects": [
        {"name": "Biology", "grade": "5"},
        {"name": "Chemistry", "grade": "5"},
        {"name": "Physics", "grade": "5"},
        {"name": "Calculus", "grade": "5"}
      ],
      "details": "Biology: 5 · Chemistry: 5 · Physics: 5 · Calculus: 5"
    }
  ]'::jsonb,
  '[
    {
      "id": "ex-ielts-2",
      "exam": "IELTS",
      "dateTaken": "2026-11-14",
      "listening": "8.0",
      "reading": "8.0",
      "writing": "6.5",
      "speaking": "7.5",
      "overall": "7.5",
      "officialObtained": true,
      "testType": "Academic",
      "reportName": "Ramanan_IELTS_Nov2026_7.5.pdf",
      "reportPath": ""
    },
    {
      "id": "ex-tbat-1",
      "exam": "TBAT",
      "yearTaken": "2026",
      "rounds": ["October"],
      "biology": "740",
      "chemistry": "730",
      "physics": "710",
      "overall": "2180",
      "reportName": "Ramanan_TBAT_Oct2026.pdf",
      "reportPath": ""
    }
  ]'::jsonb,
  '[
    {
      "id": "act-1",
      "title": "POSN Biology Olympiad Camp 2",
      "hostOrganisation": "IPST / POSN Foundation",
      "category": "Academic",
      "type": "Academic Quiz / Olympiad Competition",
      "level": "National Level",
      "dateRange": "Mar - Apr 2026",
      "hours": 90,
      "outcome": "Completed Camp 2 training with national certificate.",
      "hasCost": "No",
      "driveLink": "https://drive.google.com/example-posn",
      "photoName": "",
      "photoPath": ""
    },
    {
      "id": "act-2",
      "title": "Internal Medicine Clinical Shadowing",
      "hostOrganisation": "Chulalongkorn Hospital",
      "category": "Medical Experiences",
      "type": "Shadowing",
      "dateRange": "Jul 2026",
      "hours": 24,
      "outcome": "Observed patient history taking and multidisciplinary ward rounds.",
      "hasCost": "No",
      "driveLink": "https://drive.google.com/example-shadowing",
      "photoName": "",
      "photoPath": ""
    }
  ]'::jsonb,
  '[
    {
      "id": "c-1",
      "date": "2026-11-25",
      "programme": "Programme B",
      "topic": "Round 1 Portfolio Strategy & Personal Statement Review",
      "summary": "Reviewed IELTS 7.5 and TBAT 2180 scores; meets Med CU & Med SI minimum thresholds. Recommended adding 1 community health project.",
      "nextSteps": "Submit final Statement of Purpose draft by Dec 12."
    }
  ]'::jsonb,
  'Nong Koom has achieved strong milestones with IELTS 7.5 and TBAT 2180, meeting all Round 1 portfolio requirements. Currently finalising portfolio layout and MMI interview preparation.',
  false
),
(
  '6000334028', 'Raweepat', 'Jaratjitwilai', 'Nong Ja', 'Bangkok Patana School', 'TCAS 70',
  array['Programme B', 'Programme C'], 'on_plan', false, '👩‍⚕️', '2026-12-09', '16:00 - 17:30',
  'Med RA (MD)', 'Med CU', 'Med CICM', 'Med PSMD', 'Med TU', 'Dent MIDS', 'Med ABAC',
  'interviewed',
  '{"submittedPortfolios":["Med RA (MD)","Med CU","Med CICM"],"interviewOffers":["Med RA (MD)","Med CICM"],"offersGiven":[],"finalSelection":"","isAllDone":false}'::jsonb,
  'IB Diploma student with strong HL Biology and Chemistry. Preparing bilingual MMI stations.',
  '{"academics":"on_target","IELTS":"on_target","TBAT":"na","CU-AAT":"on_target","AKAT":"na","UCAT":"on_target"}'::jsonb,
  '{"projects":[]}'::jsonb,
  '{
    "meetingDate": "2026-11-30",
    "nextMeetingDate": "2026-12-09",
    "meetingActivities": "Conducted 4-station bilingual MMI simulation covering medical ethics, resource allocation, and empathy communication.",
    "strengths": "Calm analytical structure, clear ethical reasoning framework, and strong English articulation.",
    "areasOfImprovement": "Incorporate concrete examples from Thai public healthcare policy when answering domestic system questions.",
    "sessionHistory": [
      {
        "id": "pc-ja-1",
        "date": "2026-11-30",
        "nextMeetingDate": "2026-12-09",
        "meetingActivities": "Conducted 4-station bilingual MMI simulation covering medical ethics, resource allocation, and empathy communication.",
        "strengths": "Calm analytical structure, clear ethical reasoning framework, and strong English articulation.",
        "areasOfImprovement": "Incorporate concrete examples from Thai public healthcare policy when answering domestic system questions."
      }
    ]
  }'::jsonb,
  '[
    {
      "id": "ac-201",
      "system": "IB (International Baccalaureate)",
      "term": "Predicted Grades (Year 13)",
      "dateTaken": "2026-11",
      "overallScore": "43 / 45 Points",
      "corePoints": "+3",
      "subjects": [
        {"name": "Biology", "level": "HL", "grade": "7"},
        {"name": "Chemistry", "level": "HL", "grade": "7"},
        {"name": "Mathematics AA", "level": "HL", "grade": "7"},
        {"name": "English A: Literature", "level": "SL", "grade": "7"},
        {"name": "Economics", "level": "SL", "grade": "6"},
        {"name": "Thai A: Language & Literature", "level": "SL", "grade": "6"}
      ],
      "details": "Biology (HL): 7 · Chemistry (HL): 7 · Math AA (HL): 7 · English A (SL): 7 · Economics (SL): 6 · Thai A (SL): 6 · TOK/EE: +3"
    }
  ]'::jsonb,
  '[
    {
      "id": "ex-201",
      "exam": "IELTS",
      "dateTaken": "2026-09-20",
      "listening": "8.5",
      "reading": "8.5",
      "writing": "7.0",
      "speaking": "8.0",
      "overall": "8.0",
      "officialObtained": true,
      "testType": "UKVI (Academic)",
      "reportName": "Raweepat_IELTS_UKVI_8.0.pdf",
      "reportPath": ""
    },
    {
      "id": "ex-202",
      "exam": "UCAT",
      "yearTaken": "2026",
      "verbalReasoning": "710",
      "decisionMaking": "760",
      "quantitativeReasoning": "810",
      "sjtBand": "Band 1",
      "overall": "2280 · Band 1",
      "reportName": "Raweepat_UCAT_2026_ScoreReport.pdf",
      "reportPath": ""
    }
  ]'::jsonb,
  '[
    {
      "id": "act-201",
      "title": "Biomedical Research Internship",
      "hostOrganisation": "Mahidol Laboratory",
      "category": "Research & Innovation",
      "type": "Lab research",
      "level": "National Level",
      "conferenceOutcome": "Participated in competition / academic conference and received an award",
      "dateRange": "Jun - Aug 2026",
      "hours": 120,
      "outcome": "Co-authored molecular oncology abstract and presented research poster.",
      "hasCost": "No",
      "driveLink": "https://drive.google.com/example-research",
      "photoName": "",
      "photoPath": ""
    }
  ]'::jsonb,
  '[
    {
      "id": "c-201",
      "date": "2026-11-30",
      "programme": "Programme C",
      "topic": "Mock MMI Session 2 & Document Verification",
      "summary": "Structured medical ethics responses clearly. Practise Thai public healthcare system scenarios.",
      "nextSteps": "Final Mock MMI coaching on Dec 9, 2026."
    }
  ]'::jsonb,
  'Nong Ja has been shortlisted for Round 1 interviews. IB Predicted 43/45, UCAT Band 1, and IELTS UKVI 8.0 place her in a highly competitive position.',
  true
),
(
  '6000161158', 'Jessica', 'Thiangthangtham', 'Nong Jessica', 'Shrewsbury International School', 'TCAS 71',
  array['Programme A', 'Programme B', 'Programme C'], 'concern', false, '🐻', '2026-11-28', '17:00 - 18:00',
  'Med KKU', 'Med CMU', 'Med SiGMA', 'Dent CU', 'Dent CMU', 'Pharm CU', 'Med RSU',
  'none',
  '{"submittedPortfolios":[],"interviewOffers":[],"offersGiven":[],"finalSelection":"","isAllDone":false}'::jsonb,
  'Monitoring IELTS Writing progression (currently 6.0). Enrolled in 1-to-1 Writing intensive.',
  '{"academics":"on_target","IELTS":"below_target","TBAT":"preparing","CU-AAT":"not_started","AKAT":"na","UCAT":"na"}'::jsonb,
  '{"projects":[]}'::jsonb,
  '{"meetingDate":"","nextMeetingDate":"","meetingActivities":"","strengths":"","areasOfImprovement":"","sessionHistory":[]}'::jsonb,
  '[
    {
      "id": "ac-301",
      "system": "A-Level",
      "term": "AS Level Results (Year 12)",
      "dateTaken": "2026-08",
      "overallScore": "A, A, A, B",
      "subjects": [
        {"name": "Biology", "grade": "A"},
        {"name": "Chemistry", "grade": "A"},
        {"name": "Mathematics", "grade": "A"},
        {"name": "Physics", "grade": "B"}
      ],
      "details": "Biology: A · Chemistry: A · Mathematics: A · Physics: B"
    }
  ]'::jsonb,
  '[
    {
      "id": "ex-301",
      "exam": "IELTS",
      "dateTaken": "2026-10-24",
      "listening": "7.0",
      "reading": "7.0",
      "writing": "6.0",
      "speaking": "6.5",
      "overall": "6.5",
      "officialObtained": true,
      "testType": "Academic",
      "reportName": "Jessica_IELTS_Oct2026.pdf",
      "reportPath": ""
    }
  ]'::jsonb,
  '[
    {
      "id": "act-301",
      "title": "Rural Community Health Screening Volunteer Camp",
      "hostOrganisation": "Shrewsbury Medical Outreach",
      "category": "Community Services",
      "type": "Community Volunteering",
      "dateRange": "Oct 2026",
      "hours": 20,
      "outcome": "Assisted with blood pressure screening and geriatric nutrition education.",
      "hasCost": "Yes",
      "driveLink": "",
      "photoName": "",
      "photoPath": ""
    }
  ]'::jsonb,
  '[
    {
      "id": "c-301",
      "date": "2026-11-05",
      "programme": "Programme B",
      "topic": "IELTS Score Improvement & TBAT Study Plan",
      "summary": "IELTS 6.5 is below the 7.0 requirement for Med KKU. Scheduled 6 Writing intensive lessons and booked January retake.",
      "nextSteps": "Review Writing Task 2 essays and confirm retake date."
    }
  ]'::jsonb,
  'Nong Jessica achieved strong AS Level grades (AAAB) and is currently focusing on raising IELTS Writing from 6.0 to 6.5+ to reach Overall 7.0.',
  false
),
(
  '6000332565', 'Kwankaow', 'Wongsawang', 'Nong Satin', 'Chulalongkorn University Demonstration Secondary School', 'TCAS 70',
  array['Programme B'], 'on_plan', false, '👧', '2026-12-11', '18:00 - 19:00',
  'Med CU', 'Med SI', 'Med TU', 'Dent CU', 'Pharm CU', 'Vet CU', 'Med VU',
  'applied',
  '{"submittedPortfolios":["Med CU","Med SI"],"interviewOffers":["Med CU"],"offersGiven":["Med CU"],"finalSelection":"Med CU","isAllDone":true}'::jsonb,
  'AKAT mock scores improving steadily. Focusing on past papers for national admission track.',
  '{"academics":"on_target","IELTS":"on_target","TBAT":"on_target","CU-AAT":"na","AKAT":"preparing","UCAT":"na"}'::jsonb,
  '{"projects":[]}'::jsonb,
  '{"meetingDate":"","nextMeetingDate":"","meetingActivities":"","strengths":"","areasOfImprovement":"","sessionHistory":[]}'::jsonb,
  '[
    {
      "id": "ac-401",
      "system": "4.00 Grading System",
      "term": "Grade 10 - Grade 12 Sem 1 (5 Semesters)",
      "dateTaken": "2026-11",
      "overallScore": "3.92",
      "subjects": [
        {"name": "Biology", "grade": "4.00"},
        {"name": "Chemistry", "grade": "4.00"},
        {"name": "Physics", "grade": "3.50"},
        {"name": "Mathematics", "grade": "4.00"}
      ],
      "details": "Biology: 4.00 · Chemistry: 4.00 · Physics: 3.50 · Mathematics: 4.00"
    }
  ]'::jsonb,
  '[
    {
      "id": "ex-401",
      "exam": "AKAT",
      "yearTaken": "2026",
      "rounds": ["August", "November"],
      "generalAptitude": "84",
      "academicAptitude": "88",
      "overall": "86.0",
      "reportName": "Kwankaow_AKAT_Nov2026.pdf",
      "reportPath": ""
    },
    {
      "id": "ex-402",
      "exam": "IELTS",
      "dateTaken": "2026-08-15",
      "listening": "8.0",
      "reading": "7.5",
      "writing": "7.0",
      "speaking": "7.5",
      "overall": "7.5",
      "officialObtained": true,
      "testType": "Academic",
      "reportName": "Kwankaow_IELTS_Aug2026.pdf",
      "reportPath": ""
    }
  ]'::jsonb,
  '[
    {
      "id": "act-401",
      "title": "National Science Week Biological Project Competition",
      "hostOrganisation": "Ministry of Higher Education, Science, Research and Innovation",
      "category": "Research & Innovation",
      "type": "Innovation",
      "level": "National Level",
      "conferenceOutcome": "Participated in competition / academic conference and received an award",
      "dateRange": "Jun - Sep 2026",
      "hours": 50,
      "outcome": "2nd Prize Award at National Science Week.",
      "hasCost": "No",
      "driveLink": "https://drive.google.com/example-sci",
      "photoName": "",
      "photoPath": ""
    }
  ]'::jsonb,
  '[
    {
      "id": "c-401",
      "date": "2026-11-26",
      "programme": "Programme B",
      "topic": "AKAT Score Analysis & Final Revision Timetable",
      "summary": "Scored 86.0 overall on AKAT. Recommended tightening time management on spatial reasoning questions.",
      "nextSteps": "Complete Mock Set 4 before Dec 11 review session."
    }
  ]'::jsonb,
  'Nong Satin achieved 86.0 on AKAT and maintains a 3.92 GPAX. Study discipline and mock test consistency remain exemplary.',
  true
),
(
  '6000419820', 'Thanakrit', 'Wongsuwan', 'Nong Tete', 'Suankularb Wittayalai School', 'TCAS 72',
  array['Programme A'], 'urgent', false, '🦊', '2026-11-28', '16:30 - 17:30',
  'Med SI', 'Med CU', 'Med NMU', 'Dent CU', 'Dent SWU', 'Pharm MU', 'Med RSU',
  'none',
  '{"submittedPortfolios":[],"interviewOffers":[],"offersGiven":[],"finalSelection":"","isAllDone":false}'::jsonb,
  'Recently transitioned from engineering track to pre-med. Requires foundational Biology review and hospital shadowing.',
  '{"academics":"preparing","IELTS":"not_started","TBAT":"not_started","CU-AAT":"na","AKAT":"not_started","UCAT":"na"}'::jsonb,
  '{
    "projects": [
      {
        "id": "proj-tete-1",
        "coaches": ["P''Kato"],
        "projectTitle": "Biodegradable Chitosan-Alginate Hydrogel Dressing for Accelerated Wound Healing",
        "projectSummary": "Investigating antimicrobial efficacy and moisture retention of locally sourced chitosan hydrogel formulations for post-operative care.",
        "startDate": "2026-10-01",
        "isFinished": false,
        "progressPct": 30,
        "lastMeetingDate": "2026-11-28",
        "latestUpdate": "Completed literature synthesis on cross-linking ratios; preparing laboratory protocol for swelling index testing.",
        "progressUpdates": [
          {
            "id": "upd-tete-1",
            "date": "2026-11-28",
            "progressPct": 30,
            "note": "Completed literature synthesis on cross-linking ratios; preparing laboratory protocol for swelling index testing."
          }
        ],
        "achievements": [],
        "images": []
      }
    ]
  }'::jsonb,
  '{"meetingDate":"","nextMeetingDate":"","meetingActivities":"","strengths":"","areasOfImprovement":"","sessionHistory":[]}'::jsonb,
  '[
    {
      "id": "ac-501",
      "system": "4.00 Grading System",
      "term": "Grade 10 Sem 1 - 2",
      "dateTaken": "2026-10",
      "overallScore": "3.68",
      "subjects": [
        {"name": "Biology", "grade": "3.50"},
        {"name": "Chemistry", "grade": "3.50"},
        {"name": "Physics", "grade": "4.00"},
        {"name": "Mathematics", "grade": "4.00"}
      ],
      "details": "Biology: 3.50 · Chemistry: 3.50 · Physics: 4.00 · Mathematics: 4.00"
    }
  ]'::jsonb,
  '[]'::jsonb,
  '[]'::jsonb,
  '[
    {
      "id": "c-501",
      "date": "2026-10-30",
      "programme": "Programme A",
      "topic": "2-Year Pre-Med Roadmap Orientation",
      "summary": "Mapped out Grade 10-11 Biology foundation courses and upcoming medical faculty open house events.",
      "nextSteps": "Parent meeting to confirm supplementary timetable and IELTS placement test."
    }
  ]'::jsonb,
  'Nong Tete has just commenced his pre-med preparation roadmap, focusing on Biology fundamentals and upcoming medical camp applications.',
  false
)
on conflict (id) do nothing;

insert into public.announcements (title, body, author, is_new, pinned)
values
(
  'Welcome to the A-list Admission Consultation Portal!',
  'Advisors can now log multiple exam attempts for IELTS, TBAT, CU-AAT, UCAT, and AKAT with official score report uploads, configure Plan A / B / C portfolios, and export Monthly Progress PDFs.',
  'Admin',
  true,
  true
),
(
  'Monthly Progress Report Reminder',
  'Please complete all student consultation notes and generate Monthly Progress PDF reports for parent groups before the 25th of each month.',
  'Lead Advisor',
  true,
  false
);
