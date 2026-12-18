
import axios from "axios";
import {
  Instructor,
  InstructorInput,
  SearchRequirements,
  SearchResponse,
} from "../types/instructor";

const api = axios.create({
  baseURL:
    process.env.REACT_APP_API_URL ||
    "http://localhost:5001/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const searchInstructors = async (
  requirements: SearchRequirements
): Promise<SearchResponse> => {
  const response = await api.post<SearchResponse>(
    "/instructors/search",
    {
      ...requirements,
      grade: Number(requirements.grade),
      dayOfWeek: Number(requirements.dayOfWeek),
    }
  );

  return response.data;
};

export async function getInstructors(): Promise<Instructor[]> {
  const response = await api.get<{ instructors: Instructor[] }>(
    "/instructors"
  );

  return response.data.instructors;
}

export async function createInstructor(
  instructor: InstructorInput
): Promise<Instructor> {
  const response = await api.post<{ instructor: Instructor }>(
    "/instructors",
    instructor
  );

  return response.data.instructor;
}

export async function updateInstructor(
  id: string,
  instructor: InstructorInput
): Promise<Instructor> {
  const response = await api.put<{ instructor: Instructor }>(
    `/instructors/${encodeURIComponent(id)}`,
    instructor
  );

  return response.data.instructor;
}

export async function deleteInstructor(
  id: string
): Promise<void> {
  await api.delete(`/instructors/${encodeURIComponent(id)}`);
}

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message ||
      "Unable to connect to the server. Please try again."
    );
  }

  return "Something went wrong. Please try again.";
}

export default api;
