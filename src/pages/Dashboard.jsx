import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import db from "../data/db";
import {
  Users,
  Briefcase,
  ClipboardList,
  Clock,
  Mail,
  Github,
  Linkedin,
} from "lucide-react";

export default function Dashboard() {
  const [stats, setStats] = useState({
    jobs: 0,
    activeJobs: 0,
    candidates: 0,
    hired: 0,
    assessments: 0,
    completedAssessments: 0,
    interviews: 0,
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    async function loadData() {
      const jobs = await db.jobs.toArray();
      const candidates = await db.candidates.toArray();
      const assessments = await db.assessments.toArray();

      const activeJobs = jobs.filter((j) => j.status?.toLowerCase() === "open");
      const hired = candidates.filter((c) => c.stage?.toLowerCase() === "hired");
      const completedAssessments = assessments.filter(
        (a) => a.status?.toLowerCase() === "completed"
      );
      const interviews = candidates.filter(
        (c) => c.stage?.toLowerCase() === "interview"
      );

      setStats({
        jobs: jobs.length,
        activeJobs: activeJobs.length,
        candidates: candidates.length,
        hired: hired.length,
        assessments: assessments.length,
        completedAssessments: completedAssessments.length,
        interviews: interviews.length,
      });

      const activities = [];
      if (activeJobs.length)
        activities.push({
          color: "green",
          text: `${activeJobs.length} active job openings`,
          period: "Ongoing",
        });
      if (candidates.length)
        activities.push({
          color: "green",
          text: `${candidates.length} total candidates`,
          period: "Current",
        });
      if (completedAssessments.length)
        activities.push({
          color: "green",
          text: `${completedAssessments.length} assessments completed`,
          period: "This week",
        });
      if (interviews.length)
        activities.push({
          color: "green",
          text: `${interviews.length} interviews scheduled`,
          period: "Ongoing",
        });

      setRecentActivity(activities);
    }
    loadData();
  }, []);

  return (
    <div className="flex flex-col h-screen bg-gray-50 overflow-hidden">
      <div className="flex-1 overflow-auto p-8">
        <h2
          className="text-4xl font-extrabold mb-2 tracking-tight"
          style={{ color: "#088F8F" }}
        >
          Dashboard
        </h2>
        <p className="text-gray-500 text-lg mb-10">
          Welcome back! Here’s your hiring overview.
        </p>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-14">
          <KpiCard
            icon={<Briefcase className="text-[#088F8F]" size={28} />}
            title="Jobs"
            value={stats.jobs}
            subtitle={`${stats.activeJobs} active`}
          />
          <KpiCard
            icon={<Users className="text-[#088F8F]" size={28} />}
            title="Candidates"
            value={stats.candidates}
            subtitle={`${stats.hired} hired`}
          />
          <KpiCard
            icon={<ClipboardList className="text-[#088F8F]" size={28} />}
            title="Assessments"
            value={stats.assessments}
            subtitle={`${stats.completedAssessments} completed`}
          />
          <KpiCard
            icon={<Clock className="text-[#088F8F]" size={28} />}
            title="Interviews"
            value={stats.interviews}
            subtitle="Ongoing"
          />
        </div>

        {/* Quick Actions */}
        <section className="mb-14">
          <h3 className="text-2xl font-bold text-gray-800 mb-6">
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <QuickActionCard
              icon={<Users className="text-[#088F8F]" size={28} />}
              title="Manage Candidates"
              description="Track and move candidates through your hiring pipeline."
              onClick={() => navigate("/candidates")}
            />
            <QuickActionCard
              icon={<Briefcase className="text-[#088F8F]" size={28} />}
              title="Post New Job"
              description="Create and publish job openings instantly."
              onClick={() => navigate("/jobs")}
            />
            <QuickActionCard
              icon={<ClipboardList className="text-[#088F8F]" size={28} />}
              title="Assess Skills"
              description="Evaluate applicants with quick assessments."
              onClick={() => navigate("/assessments")}
            />
          </div>
        </section>

        {/* Recent Activity */}
        <section>
          <h3 className="text-2xl font-bold text-gray-800 mb-6">
            Recent Activity
          </h3>
          <div className="bg-white rounded-2xl shadow-md border border-gray-200 overflow-hidden">
            {recentActivity.length === 0 ? (
              <p className="text-gray-500 text-base p-6 text-center">
                No recent activity available.
              </p>
            ) : (
              <div className="divide-y divide-gray-100">
                {recentActivity.map((item, i) => (
                  <ActivityItem
                    key={i}
                    color={item.color}
                    text={item.text}
                    period={item.period}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-5 px-8 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-sm">
        <div className="text-center sm:text-left">
          <h4 className="text-lg font-bold text-gray-800">
            TalentFlow Platform
          </h4>
          <p className="text-sm text-gray-500">
            Simplifying recruitment with smart tools and real-time insights.
          </p>
        </div>

        <div className="flex gap-6 text-gray-600">
          <a
            href="mailto:ojhaanjali2004@gmail.com"
            className="hover:text-[#088F8F] transition"
          >
            <Mail size={22} />
          </a>
          <a
            href="https://github.com/OjHa-AnJaLi1903"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[#088F8F] transition"
          >
            <Github size={22} />
          </a>
          <a
            href="https://www.linkedin.com/in/anjali-ojha-/"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[#088F8F] transition"
          >
            <Linkedin size={22} />
          </a>
        </div>

        <p className="text-xs text-gray-400 sm:text-right">
          © {new Date().getFullYear()} TalentFlow. All rights reserved.
        </p>
      </footer>
    </div>
  );
}

/* ---------- Subcomponents ---------- */

function KpiCard({ icon, title, value, subtitle }) {
  return (
    <div className="bg-white p-7 rounded-2xl shadow-sm border border-gray-200 flex flex-col hover:shadow-lg transition duration-300">
      <div className="flex items-center gap-4 mb-4">
        <div className="bg-green-50 p-3 rounded-xl">{icon}</div>
        <h3 className="text-xl font-semibold text-gray-800">{title}</h3>
      </div>
      <p className="text-4xl font-extrabold text-gray-900">{value}</p>
      <p className="text-base text-gray-500 font-medium">{subtitle}</p>
    </div>
  );
}

function QuickActionCard({ title, description, icon, onClick }) {
  return (
    <div
      onClick={onClick}
      className="rounded-2xl p-6 border border-green-200 bg-white hover:bg-green-50 hover:shadow-md transition duration-300 cursor-pointer flex items-start gap-4"
    >
      <div className="p-3 bg-green-50 rounded-xl">{icon}</div>
      <div>
        <h3 className="font-bold text-lg text-gray-800 mb-1">{title}</h3>
        <p className="text-gray-600 text-base leading-snug">{description}</p>
      </div>
    </div>
  );
}

function ActivityItem({ color, text, period }) {
  const colorMap = {
    green: "bg-[#088F8F]",
    blue: "bg-[#088F8F]",
    purple: "bg-[#088F8F]",
    orange: "bg-[#088F8F]",
  };
  return (
    <div className="flex justify-between items-center px-6 py-4 hover:bg-gray-50 transition">
      <div className="flex items-center gap-4">
        <div className={`w-3 h-3 rounded-full ${colorMap[color]}`}></div>
        <span className="text-gray-800 text-base font-medium">{text}</span>
      </div>
      <span className="text-sm text-gray-500">{period}</span>
    </div>
  );
}
