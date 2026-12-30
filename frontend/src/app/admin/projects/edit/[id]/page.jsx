"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { ProjectForm } from "@/components/ProjectForm";
import { adminApi } from "@/lib/api";

export default function EditProjectPage() {
  const params = useParams();
  const router = useRouter();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    let active = true;
    adminApi
      .getProject(id)
      .then((data) => {
        if (!active) return;
        setProject(data.project);
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 401) {
          router.replace("/admin/login");
          return;
        }
        setError(err.message || "Could not load project.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, router]);

  return (
    <AdminShell
      title={project ? `Edit: ${project.title}` : "Edit Project"}
      subtitle="Update project content, images, technologies, status, or ordering."
      actions={
        <Link href="/admin/projects" className="form-secondary type-mono-bold">
          ← BACK
        </Link>
      }
    >
      {loading ? (
        <p className="type-mono" style={{ color: "var(--muted)" }}>
          [ LOADING PROJECT ]
        </p>
      ) : error ? (
        <div className="alert-error type-body" role="alert">
          {error}
        </div>
      ) : project ? (
        <ProjectForm mode="edit" initialData={project} />
      ) : null}
    </AdminShell>
  );
}
