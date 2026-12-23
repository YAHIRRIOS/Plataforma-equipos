import { api } from "./api.js";

export const createTask = async (classId, taskData) => {
    return await api.post(`/class/${classId}/tasks`, taskData);
}


export const getTasksByClass = async (classId) => {
    return await api.get(`/class/${classId}/tasks`);
};

export const uploadTask = async (classId, taskId, taskData) => {
    return await api.post(`/class/${classId}/tasks/${taskId}/submit`, taskData);
}

export const getTaskSubmissions = async (classId, taskId) => {
    return await api.get(`/class/${classId}/tasks/${taskId}/submissions`);
}

export const getMySubmission = async (classId, taskId) => {
    return await api.get(`/class/${classId}/tasks/${taskId}/my-submission`);
}

export const gradeSubmission = async (classId, taskId, studentId, grade) => {
    return await api.patch(`/class/${classId}/tasks/${taskId}/submissions/${studentId}/grade`, { grade });
};

export const getSubmissionFile = async (classId, taskId, studentId) => {
    return await api.get(`/class/${classId}/tasks/${taskId}/submissions/${studentId}/file`, {
        responseType: "blob"
    });
};

