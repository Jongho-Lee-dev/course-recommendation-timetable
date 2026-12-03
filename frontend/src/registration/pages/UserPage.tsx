import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useCatalog } from "../../shared/hooks/useCatalog";
import { api } from "../../shared/api";

export default function UserPage() {
  const { departments } = useCatalog().data!;
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState("");
  const [selectedGrade, setSelectedGrade] = useState("");
  const [studentId, setStudentId] = useState("");

  const [selectedCollege, setSelectedCollege] = useState("");
  const [selectedFaculty, setSelectedFaculty] = useState("");
  const [selectedMajor, setSelectedMajor] = useState("");

  const [completedCredits, setCompletedCredits] = useState("");
  const [maxCredits, setMaxCredits] = useState("");
  const [graduationCredits, setGraduationCredits] = useState("");

  const colleges = useMemo(() => {
    return [
      ...new Set(
        departments.map((department) => department.collegeName).filter(Boolean),
      ),
    ];
  }, [departments]);

  const faculties = useMemo(() => {
    return [
      ...new Set(
        departments
          .filter(
            (department) =>
              department.collegeName === selectedCollege &&
              department.facultyName,
          )
          .map((department) => department.facultyName),
      ),
    ];
  }, [departments, selectedCollege]);

  const collegeMajors = useMemo(() => {
    return [
      ...new Set(
        departments
          .filter(
            (department) =>
              department.collegeName === selectedCollege &&
              !department.facultyName,
          )
          .map((department) => department.majorName),
      ),
    ];
  }, [departments, selectedCollege]);

  const facultyMajors = useMemo(() => {
    return [
      ...new Set(
        departments
          .filter(
            (department) =>
              department.facultyName === selectedFaculty &&
              (department.collegeName || "") === selectedCollege,
          )
          .map((department) => department.majorName),
      ),
    ];
  }, [departments, selectedFaculty, selectedCollege]);

  const independentFaculties = useMemo(() => {
    return [
      ...new Set(
        departments
          .filter(
            (department) => !department.collegeName && department.facultyName,
          )
          .map((department) => department.facultyName),
      ),
    ];
  }, [departments]);

  const independentMajors = useMemo(() => {
    return [
      ...new Set(
        departments
          .filter(
            (department) => !department.collegeName && !department.facultyName,
          )
          .map((department) => department.majorName),
      ),
    ];
  }, [departments]);

  const handleCollegeChange = (value: string) => {
    setSelectedCollege(value);
    setSelectedFaculty("");
    setSelectedMajor("");
  };
  const handleFacultyChange = (value: string) => {
    setSelectedFaculty(value);
    setSelectedMajor("");
  };

  const hasCollegeFaculty = faculties.length > 0;

  const hasIndependentFaculty = independentFaculties.length > 0;

  const handleUserSave = async () => {
    if (busy) return;

    const completed = Number(completedCredits);
    const max = Number(maxCredits);
    const graduation = Number(graduationCredits);

    if (
      !name.trim() ||
      !selectedGrade ||
      !studentId.trim() ||
      !selectedMajor ||
      !completedCredits ||
      !maxCredits ||
      !graduationCredits
    ) {
      toast.error("모든 학생 정보를 입력해주세요.");
      return;
    }

    if (
      ![completed, max, graduation].every(Number.isFinite) ||
      completed < 0 ||
      max <= 0 ||
      max > 50 ||
      graduation <= 0
    ) {
      toast.error("학점 정보를 올바르게 입력해주세요.");
      return;
    }

    if (completed > graduation) {
      toast.error("이수 학점은 졸업 필요 학점보다 클 수 없습니다.");
      return;
    }

    if (studentId.trim().length > 30 || name.trim().length > 80) {
      toast.error("학번은 30자, 이름은 80자 이내로 입력해주세요.");
      return;
    }
    if (password.length < 8 || password.length > 128) {
      toast.error("비밀번호는 8~128자로 입력해주세요.");
      return;
    }
    if (password !== passwordConfirm) {
      toast.error("비밀번호 확인이 일치하지 않습니다.");
      return;
    }
    const department = departments.find(
      (d) =>
        d.majorName === selectedMajor &&
        (d.collegeName || "") === selectedCollege &&
        (d.facultyName || "") === selectedFaculty,
    );
    if (!department) {
      toast.error("소속 학과를 다시 선택해주세요.");
      return;
    }
    setBusy(true);
    try {
      await api<{ status: string }>("/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          studentId: studentId.trim(),
          password,
          name: name.trim(),
          grade: Number(selectedGrade),
          departmentId: department.id,
          completedCredits: completed,
          graduationCredits: graduation,
          maxCredits: max,
        }),
      });
      toast.success(
        "회원가입이 완료되었습니다. 학번과 비밀번호로 로그인해주세요.",
      );
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "회원가입에 실패했습니다. 다시 시도해주세요.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fafafd] px-6">
      <div className="w-full max-w-3xl">
        <div className="mb-5">
          <h1 className="text-xl font-bold text-[#5d6070]">수강신청 사이트</h1>

          <p className="mt-1 text-xs text-[#777a89]">
            회원가입에 필요한 학생 정보와 비밀번호를 입력해주세요.
          </p>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            void handleUserSave();
          }}
          className="rounded-xl border border-[#dddfe6] bg-white"
        >
          <div className="border-b border-[#ececf0] px-5 py-4">
            <h2 className="text-sm font-bold text-[#5d6070]">회원가입</h2>

            <p className="mt-1 text-[10px] text-[#a0a3b0]">
              가입한 학번과 비밀번호로 로그인할 수 있습니다.
            </p>
          </div>

          <fieldset disabled={busy} className="min-w-0 border-0 p-0">
            <div className="grid grid-cols-1 gap-4 px-5 py-5 min-[701px]:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-[#5d6070]">
                  이름
                </label>

                <input
                  type="text"
                  placeholder="이름을 입력하세요"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-md border border-[#dddfe6] bg-white px-3 py-2 text-[10px] text-[#5d6070] outline-none placeholder:text-[#a0a3b0] focus:border-[#a99aed]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-[#5d6070]">
                  학년
                </label>

                <select
                  value={selectedGrade}
                  onChange={(e) => setSelectedGrade(e.target.value)}
                  className="w-full rounded-md border border-[#dddfe6] bg-white px-3 py-2 text-[10px] text-[#5d6070] outline-none transition focus:border-[#a99aed]"
                >
                  <option value="">학년 선택</option>
                  <option value="1">1학년</option>
                  <option value="2">2학년</option>
                  <option value="3">3학년</option>
                  <option value="4">4학년</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-[#5d6070]">
                  학번
                </label>

                <input
                  type="text"
                  placeholder="학번을 입력하세요"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="w-full rounded-md border border-[#dddfe6] bg-white px-3 py-2 text-[10px] text-[#5d6070] outline-none placeholder:text-[#a0a3b0] focus:border-[#a99aed]"
                />
              </div>

              <div>
                <label
                  htmlFor="signup-password"
                  className="mb-1.5 block text-[11px] font-semibold text-[#5d6070]"
                >
                  비밀번호
                </label>
                <input
                  id="signup-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  maxLength={128}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="8~128자 비밀번호"
                  className="w-full rounded-md border border-[#dddfe6] bg-white px-3 py-2 text-[10px] text-[#5d6070] outline-none focus:border-[#a99aed]"
                />
              </div>
              <div>
                <label
                  htmlFor="signup-passwordConfirm"
                  className="mb-1.5 block text-[11px] font-semibold text-[#5d6070]"
                >
                  비밀번호 확인
                </label>
                <input
                  id="signup-passwordConfirm"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  maxLength={128}
                  value={passwordConfirm}
                  onChange={(e) => setPasswordConfirm(e.target.value)}
                  placeholder="비밀번호를 다시 입력하세요"
                  className="w-full rounded-md border border-[#dddfe6] bg-white px-3 py-2 text-[10px] text-[#5d6070] outline-none focus:border-[#a99aed]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-[#5d6070]">
                  소속
                </label>

                <div className="flex gap-2">
                  {colleges.length > 0 && (
                    <select
                      value={selectedCollege}
                      onChange={(e) => handleCollegeChange(e.target.value)}
                      className="min-w-0 flex-1 rounded-md border border-[#dddfe6] bg-white px-3 py-2 text-[10px] text-[#5d6070] outline-none transition focus:border-[#a99aed]"
                    >
                      <option value="">단과대 선택</option>

                      {colleges.map((college) => (
                        <option key={college} value={college}>
                          {college}
                        </option>
                      ))}
                    </select>
                  )}

                  {selectedCollege && hasCollegeFaculty && (
                    <select
                      value={selectedFaculty}
                      onChange={(e) => handleFacultyChange(e.target.value)}
                      disabled={!selectedCollege}
                      className="min-w-0 flex-1 rounded-md border border-[#dddfe6] bg-white px-3 py-2 text-[10px] text-[#5d6070] outline-none transition focus:border-[#a99aed] disabled:bg-[#fafafd] disabled:text-[#a0a3b0]"
                    >
                      <option value="">학부 선택</option>

                      {faculties.map((faculty) => (
                        <option key={faculty} value={faculty}>
                          {faculty}
                        </option>
                      ))}
                    </select>
                  )}

                  {selectedCollege && (
                    <select
                      value={selectedMajor}
                      onChange={(e) => setSelectedMajor(e.target.value)}
                      disabled={hasCollegeFaculty ? !selectedFaculty : false}
                      className="min-w-0 flex-1 rounded-md border border-[#dddfe6] bg-white px-3 py-2 text-[10px] text-[#5d6070] outline-none transition focus:border-[#a99aed] disabled:bg-[#fafafd] disabled:text-[#a0a3b0]"
                    >
                      <option value="">학과 선택</option>

                      {(hasCollegeFaculty ? facultyMajors : collegeMajors).map(
                        (major) => (
                          <option key={major} value={major}>
                            {major}
                          </option>
                        ),
                      )}
                    </select>
                  )}

                  {!selectedCollege && hasIndependentFaculty && (
                    <select
                      value={selectedFaculty}
                      onChange={(e) => {
                        handleFacultyChange(e.target.value);
                      }}
                      className="min-w-0 flex-1 rounded-md border border-[#dddfe6] bg-white px-3 py-2 text-[10px] text-[#5d6070] outline-none transition focus:border-[#a99aed]"
                    >
                      <option value="">학부 선택</option>

                      {independentFaculties.map((faculty) => (
                        <option key={faculty} value={faculty}>
                          {faculty}
                        </option>
                      ))}
                    </select>
                  )}

                  {!selectedCollege &&
                    !selectedFaculty &&
                    independentMajors.length > 0 && (
                      <select
                        value={selectedMajor}
                        onChange={(e) => setSelectedMajor(e.target.value)}
                        className="min-w-0 flex-1 rounded-md border border-[#dddfe6] bg-white px-3 py-2 text-[10px] text-[#5d6070] outline-none transition focus:border-[#a99aed]"
                      >
                        <option value="">학과 선택</option>

                        {independentMajors.map((major) => (
                          <option key={major} value={major}>
                            {major}
                          </option>
                        ))}
                      </select>
                    )}

                  {!selectedCollege && selectedFaculty && (
                    <select
                      value={selectedMajor}
                      onChange={(e) => setSelectedMajor(e.target.value)}
                      className="min-w-0 flex-1 rounded-md border border-[#dddfe6] bg-white px-3 py-2 text-[10px] text-[#5d6070] outline-none transition focus:border-[#a99aed]"
                    >
                      <option value="">학과 선택</option>

                      {facultyMajors.map((major) => (
                        <option key={major} value={major}>
                          {major}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-[#5d6070]">
                  이수 학점
                </label>

                <input
                  type="number"
                  min="0"
                  placeholder="예: 72"
                  value={completedCredits}
                  onChange={(e) => setCompletedCredits(e.target.value)}
                  className="w-full rounded-md border border-[#dddfe6] bg-white px-3 py-2 text-[10px] text-[#5d6070] outline-none placeholder:text-[#a0a3b0] focus:border-[#a99aed]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-[#5d6070]">
                  학기당 최대 신청 학점
                </label>

                <input
                  type="number"
                  min="1"
                  placeholder="예: 18"
                  value={maxCredits}
                  onChange={(e) => setMaxCredits(e.target.value)}
                  className="w-full rounded-md border border-[#dddfe6] bg-white px-3 py-2 text-[10px] text-[#5d6070] outline-none placeholder:text-[#a0a3b0] focus:border-[#a99aed]"
                />
              </div>

              <div className="min-[701px]:col-span-2">
                <label className="mb-1.5 block text-[11px] font-semibold text-[#5d6070]">
                  졸업 필요 학점
                </label>

                <input
                  type="number"
                  min="1"
                  placeholder="예: 130"
                  value={graduationCredits}
                  onChange={(e) => setGraduationCredits(e.target.value)}
                  className="w-full rounded-md border border-[#dddfe6] bg-white px-3 py-2 text-[10px] text-[#5d6070] outline-none placeholder:text-[#a0a3b0] focus:border-[#a99aed]"
                />
              </div>
            </div>
          </fieldset>
          <div className="flex items-center justify-between border-t border-[#ececf0] px-5 py-4">
            <Link
              to="/login"
              className="text-xs text-[#7658e9] hover:underline"
            >
              로그인으로 돌아가기
            </Link>
            <button
              type="submit"
              disabled={busy}
              className="rounded-md bg-[#7658e9] px-4 py-2 text-[10px] font-semibold text-white transition hover:bg-[#a99aed]"
            >
              {busy ? "가입 중…" : "회원가입"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
