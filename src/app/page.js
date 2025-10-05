"use client";
import { useEffect, useRef, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Upload, FileText, Loader2, Download, BookOpen, ClipboardCheck, AlertCircle } from "lucide-react";
import { useUploadAssignmentsMutation } from "@/redux/slices/apiSlice";

const schema = yup.object().shape({
  instructions: yup.string().required("Instructions are required"),
  mode: yup.string().oneOf(["strict", "loose"]).required("Mode is required"),
  totalMarks: yup
    .number()
    .typeError("Total marks must be a number")
    .min(1, "At least 1 mark")
    .max(1000, "Maximum 1000 marks")
    .required("Total marks are required"),
  files: yup
    .mixed()
    .test("required", "Please upload at least one PDF", (value) => value?.length > 0)
    .test("maxFiles", "Maximum 30 PDFs allowed", (value) => !value || value.length <= 30)
    .test("fileSize", "Each PDF must be less than 10MB", (value) => {
      if (!value) return true;
      return Array.from(value).every((file) => file.size <= 10 * 1024 * 1024);
    }),
});

export function Header() {
  return (
    <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-8 px-6 rounded-2xl shadow-lg mb-8">
      <div className="flex items-center gap-3 mb-2">
        <BookOpen className="w-10 h-10" />
        <h1 className="text-3xl font-bold">Assignment Evaluator</h1>
      </div>
      <p className="text-indigo-100 ml-13">Intelligent grading system powered by AI</p>
    </div>
  );
}

export function UploadForm({ onSubmit, isLoading, register, errors, control, handleSubmit }) {
  const [fileCount, setFileCount] = useState(0);

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 space-y-6">
      <div className="border-l-4 border-blue-500 bg-blue-50 p-4 rounded-r-lg">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-blue-800">
            <p className="font-semibold mb-1">Upload Guidelines:</p>
            <ul className="list-disc list-inside space-y-1 text-blue-700">
              <li>Maximum 30 PDF files per upload</li>
              <li>Each PDF must be less than 10MB</li>
              <li>Only PDF format is accepted</li>
            </ul>
          </div>
        </div>
      </div>

      <div>
        <label className="block font-semibold text-gray-700 mb-2 flex items-center gap-2">
          <ClipboardCheck className="w-5 h-5 text-indigo-600" />
          Grading Instructions
        </label>
        <textarea
          {...register("instructions")}
          rows={4}
          className="w-full border-2 border-gray-200 rounded-xl p-3 mt-1 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all outline-none"
          placeholder="Enter detailed grading criteria and instructions..."
        />
        {errors.instructions && (
          <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {errors.instructions.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block font-semibold text-gray-700 mb-2">Grading Mode</label>
          <select
            {...register("mode")}
            className="w-full border-2 border-gray-200 rounded-xl p-3 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all outline-none cursor-pointer"
          >
            <option value="">Select Mode</option>
            <option value="strict">Strict - Detailed Evaluation</option>
            <option value="loose">Loose - Lenient Evaluation</option>
          </select>
          {errors.mode && (
            <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
              <AlertCircle className="w-4 h-4" />
              {errors.mode.message}
            </p>
          )}
        </div>

        <div>
          <label className="block font-semibold text-gray-700 mb-2">Total Marks</label>
          <input
            type="number"
            {...register("totalMarks")}
            className="w-full border-2 border-gray-200 rounded-xl p-3 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all outline-none"
            placeholder="e.g. 100"
          />
          {errors.totalMarks && (
            <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
              <AlertCircle className="w-4 h-4" />
              {errors.totalMarks.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label className="block font-semibold text-gray-700 mb-2">Upload Assignments</label>
        <Controller
          name="files"
          control={control}
          render={({ field }) => (
            <div className="relative">
              <input
                type="file"
                multiple
                accept="application/pdf"
                onChange={(e) => {
                  field.onChange(e.target.files);
                  setFileCount(e.target.files?.length || 0);
                }}
                className="w-full border-2 border-dashed border-gray-300 rounded-xl p-4 cursor-pointer hover:border-indigo-400 transition-all file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:text-indigo-700 file:font-semibold file:cursor-pointer hover:file:bg-indigo-100"
              />
              {fileCount > 0 && (
                <p className="text-sm text-gray-600 mt-2">{fileCount} file(s) selected</p>
              )}
            </div>
          )}
        />
        {errors.files && (
          <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {errors.files.message}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={handleSubmit(onSubmit)}
        disabled={isLoading}
        className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-4 rounded-xl flex items-center justify-center gap-3 hover:from-indigo-700 hover:to-purple-700 transition-all font-semibold text-lg shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-6 h-6 animate-spin" />
            Processing Assignments...
          </>
        ) : (
          <>
            <Upload className="w-6 h-6" />
            Upload & Evaluate
          </>
        )}
      </button>
    </div>
  );
}

export function ResultsTable({ results, csv, onDownload }) {
  if (results.length === 0) return null;

  return (
    <div className="mt-8 bg-white rounded-2xl shadow-lg p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <FileText className="w-7 h-7 text-indigo-600" />
          Evaluation Results
        </h2>
        {csv && (
          <button
            onClick={onDownload}
            className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 hover:from-green-600 hover:to-emerald-600 transition-all font-semibold shadow-md hover:shadow-lg cursor-pointer"
          >
            <Download className="w-5 h-5" />
            Download CSV
          </button>
        )}
      </div>

      <div className="overflow-x-auto rounded-xl border-2 border-gray-200">
        <table className="w-full">
          <thead className="bg-gradient-to-r from-indigo-50 to-purple-50">
            <tr>
              <th className="border-b-2 border-gray-200 p-4 text-left font-bold text-gray-700">Student Name</th>
              <th className="border-b-2 border-gray-200 p-4 text-left font-bold text-gray-700">Roll Number</th>
              <th className="border-b-2 border-gray-200 p-4 text-left font-bold text-gray-700">Score</th>
              <th className="border-b-2 border-gray-200 p-4 text-left font-bold text-gray-700">Remarks</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r, idx) => (
              <tr
                key={idx}
                className="hover:bg-indigo-50 transition-colors"
              >
                <td className="border-b border-gray-200 p-4 font-medium text-gray-800">{r.name}</td>
                <td className="border-b border-gray-200 p-4 text-gray-700">{r.roll}</td>
                <td className="border-b border-gray-200 p-4">
                  <span className="inline-block bg-indigo-100 text-indigo-700 px-3 py-1 rounded-lg font-semibold">
                    {r.score}
                  </span>
                </td>
                <td className="border-b border-gray-200 p-4 text-gray-600 text-sm">{r.remarks}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function Home() {
  const [results, setResults] = useState([]);
  const [csv, setCsv] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const tableRef = useRef(null); // ✅ reference for results section

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
  } = useForm({
    resolver: yupResolver(schema),
  });

  const [uploadAssignments] = useUploadAssignmentsMutation();

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);

      const formData = new FormData();
      Array.from(data.files).forEach((file) => formData.append("files", file));
      formData.append("instructions", data.instructions);
      formData.append("mode", data.mode);
      formData.append("totalMarks", data.totalMarks);

      const res = await uploadAssignments(formData).unwrap();

      if (res.success) {
        setResults(res.results);
        setCsv(res.csv);
      }
    } catch (err) {
      console.error("Upload failed:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ Scroll to results table when new results appear
  useEffect(() => {
    if (results.length > 0 && tableRef.current) {
      tableRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [results]);

  const handleDownloadCsv = () => {
    if (!csv) return;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "marksheet.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        <Header />

        <UploadForm
          onSubmit={onSubmit}
          isLoading={isLoading}
          register={register}
          errors={errors}
          control={control}
          handleSubmit={handleSubmit}
        />

        {/* ✅ Attach ref to scroll target */}
        <div ref={tableRef}>
          <ResultsTable results={results} csv={csv} onDownload={handleDownloadCsv} />
        </div>
      </div>
    </div>
  );
}
