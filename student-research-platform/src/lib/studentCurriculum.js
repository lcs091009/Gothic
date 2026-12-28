import {curriculumByCurrentGrade} from "../data/curriculumChoices.js";
const clean = values => [...new Set(values.slice(0,160).filter(value=>typeof value==="string" && value.trim() && value.trim().length<=80 && !Array.from(value).some(char=>char.charCodeAt(0)<32 || char.charCodeAt(0)===127)).map(value=>value.trim()))];
export function studentCurriculum(profile={}) {
  profile=profile || {};
  const raw=String(profile.current_grade || profile.grade || "");
  const grade=/^[123](학년)?$/.test(raw) ? `${raw[0]}학년`:raw;
  const curriculum=curriculumByCurrentGrade[grade];
  const saved={...profile.grade2_choices,...profile.grade3_choices,...profile.selected_choices};
  const groups=(curriculum?.groups || []).map(group=>({
    semester:group.semesterLabel,offered:group.subjects,
    selected:clean(Array.isArray(saved[group.id]) ? saved[group.id]:[]).filter(subject=>group.subjects.includes(subject)),
  }));
  const selected=clean(groups.flatMap(group=>group.selected));
  const unverified=clean(Object.values(saved).slice(0,64).flatMap(value=>Array.isArray(value) ? value:[])).filter(subject=>!selected.includes(subject));
  return {grade,admissionYear:curriculum?.admissionYear || "",label:curriculum?.curriculumLabel || "편제표 미등록",groups,selected,unverified,
    offered:clean(groups.flatMap(group=>group.offered)),
    coverage:"저장된 선택과목 편제만 포함. 공통·필수 과목 전체 편제 및 실제 이수 여부는 확인되지 않음",
    recommendationRule:"selected는 배경 정보이며 주제 선정에 가중치를 주지 말 것. offered는 개설 과목이며 수강 중이라고 단정하지 말 것. unverified는 해당 학년 편제와 대조되지 않은 저장값. 활동의 과목도 참고하되 모든 개설 과목을 이 학생의 수강 과목으로 간주하지 말 것."};
}
export function subjectGroups(profile,records=[]) {
  const curriculum=studentCurriculum(profile);
  const used=new Set();
  const group=(label,values)=>({label,subjects:clean(values).filter(value=>{if(used.has(value)) return false;used.add(value);return true;})});
  return [group("내가 저장한 선택과목",curriculum.selected),group("활동에 기록된 과목",records.map(record=>record.subject)),
    group(`${curriculum.label} · 다른 개설 과목`,curriculum.offered),group("추가 저장 과목 · 편제 확인 필요",curriculum.unverified),
    group("기타 과목",["국어","수학","영어","사회","한국사","물리학","화학","생명과학","지구과학","정보"])].filter(group=>group.subjects.length);
}

export const CURRICULUM_GUIDANCE = "저장된 선택과목(selected)과의 일치 여부는 주제 선정 기준에서 제외한다. offered는 개설 목록이므로 전부 수강 중이라고 말하지 않는다. unverified는 수강 확인이 안 된 값이다. 직접 지정한 과목도 참고 정보로만 사용한다. 공통·필수 과목 전체 편제는 제공되지 않았으므로 없는 과목이나 이수 사실을 만들지 않는다. academic.learning의 해당 개정 교육과정 성취기준과 내용 영역을 고교 범위 판단에 사용한다. 주제 분석·심화탐구에서 academic.learning.textbookReferences의 확인된 참고 교과서 대·중·소단원을 실제 자료의 개념과 연결할 수 있다. 참고 교과서명은 밝히되 학생 사용 교과서·이수 단원으로 단정하지 않는다. 수업별 학습목표는 lessonObjective 값 또는 첨부에 실제로 있을 때만 인용하며 null이면 미확보로 둔다. 성취기준을 수업별 학습목표로 바꾸거나 없는 단원·진도를 만들지 않는다. 교육과정 범위: 보고서의 질문과 한계에서 출발하고 academic.learning.courses는 관련 개념을 설명할 때만 참고한다. 교과 연결과 주제의 connection에는 실제 근거가 된 성취기준 코드를 제공된 criteria에 있을 때만 [12물리01-02]처럼 붙인다. 관련 기준이 없으면 코드를 생략한다. academic.nextGrade가 있으면 그 편제의 과목과 내용 영역으로 연결하되 현재 선택과목을 다음 학년 정보로 대체하지 않는다. 탐구 방법은 학교에서 실행할 수 있는 실험·조사·공개 자료 분석으로 제안한다. 필요하면 대학 수준 원리나 분석법도 쉽게 풀어 설명하고 학교에서 재현하거나 공개 데이터로 검증할 방법을 함께 제시한다. analysis와 exploration의 intro와 guidelines.detail에서 가장 중요한 개념·판단 기준 1~2개만 **굵게** 표시하며 문장 전체를 강조하지 않는다.";
