"use client";

import React from "react";
import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { ProjectForm } from "@/components/ProjectForm";

export default function NewProjectPage() {
  return (
    <AdminShell
      title="New Project"
      subtitle="Add a new project, upload images, and publish live or save as a draft."
      actions={
        <Link href="/admin/projects" className="form-secondary type-mono-bold">
          ← BACK
        </Link>
      }
    >
      <ProjectForm mode="create" />
    </AdminShell>
  );
}
