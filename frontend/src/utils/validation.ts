// 파일 유효성 검사 관련 상수
export const FILE_LIMITS = {
  MAX_FILE_SIZE_BYTES: 10_000_000, // 10MB
  MAX_FILE_COUNT: 10,
  ALLOWED_IMAGE_TYPES: [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/gif",
    "image/webp",
  ],
} as const;

// 텍스트 길이 제한 상수
export const TEXT_LIMITS = {
  MAX_TITLE_LENGTH: 100,
  MAX_CONTENT_LENGTH: 3000,
  MAX_COMMENT_LENGTH: 500,
} as const;

// 파일 유효성 검사 함수
export interface FileValidationResult {
  isValid: boolean;
  errors: string[];
  validFiles: File[];
}

// 이미지 파일 시그니처 검사 함수 추가
export const isRealImageFile = async (file: File): Promise<boolean> => {
  const signatures: { [key: string]: number[] } = {
    jpg: [0xff, 0xd8, 0xff],
    png: [0x89, 0x50, 0x4e, 0x47],
    gif: [0x47, 0x49, 0x46, 0x38],
    webp: [0x52, 0x49, 0x46, 0x46], // 'RIFF'
  };

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const arr = new Uint8Array(reader.result as ArrayBuffer);
      if (
        arr.length >= 4 &&
        (arr.slice(0, 3).every((v, i) => v === signatures.jpg[i]) ||
          arr.slice(0, 4).every((v, i) => v === signatures.png[i]) ||
          arr.slice(0, 4).every((v, i) => v === signatures.gif[i]) ||
          arr.slice(0, 4).every((v, i) => v === signatures.webp[i]))
      ) {
        resolve(true);
      } else {
        resolve(false);
      }
    };
    reader.readAsArrayBuffer(file.slice(0, 4));
  });
};

export const validateFiles = async (
  files: File[],
  existingCount: number = 0,
  maxFileSize: number = FILE_LIMITS.MAX_FILE_SIZE_BYTES,
  maxFileCount: number = FILE_LIMITS.MAX_FILE_COUNT,
  allowedTypes: readonly string[] = FILE_LIMITS.ALLOWED_IMAGE_TYPES
): Promise<FileValidationResult> => {
  const errors: string[] = [];
  const validFiles: File[] = [];

  if (existingCount + files.length > maxFileCount) {
    errors.push(`이미지는 최대 ${maxFileCount}개까지 업로드할 수 있습니다.`);
    return { isValid: false, errors, validFiles };
  }

  for (const file of files) {
    if (file.size > maxFileSize) {
      errors.push(
        `${file.name}: 파일 크기가 ${formatFileSize(maxFileSize)}를 초과합니다.`
      );
      continue;
    }
    if (!allowedTypes.includes(file.type)) {
      errors.push(`${file.name}: 지원하지 않는 파일 형식입니다.`);
      continue;
    }
    if (!(await isRealImageFile(file))) {
      errors.push(`${file.name}: 이미지 파일이 아닙니다.`);
      continue;
    }
    validFiles.push(file);
  }

  return {
    isValid: errors.length === 0,
    errors,
    validFiles,
  };
};

// 텍스트 유효성 검사 함수
export interface TextValidationResult {
  isValid: boolean;
  error?: string;
}

export const validateText = (
  text: string,
  maxLength: number,
  fieldName: string = "텍스트"
): TextValidationResult => {
  if (!text.trim()) {
    return {
      isValid: false,
      error: `${fieldName}을 입력해주세요.`,
    };
  }

  if (text.length > maxLength) {
    return {
      isValid: false,
      error: `${fieldName}은 ${maxLength}자 이하여야 합니다.`,
    };
  }

  return { isValid: true };
};

// 이메일 유효성 검사
export const validateEmail = (email: string): TextValidationResult => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email.trim()) {
    return {
      isValid: false,
      error: "이메일을 입력해주세요.",
    };
  }

  if (!emailRegex.test(email)) {
    return {
      isValid: false,
      error: "올바른 이메일 형식을 입력해주세요.",
    };
  }

  return { isValid: true };
};

// 비밀번호 유효성 검사
export const validatePassword = (password: string): TextValidationResult => {
  if (!password) {
    return {
      isValid: false,
      error: "비밀번호를 입력해주세요.",
    };
  }

  if (password.length < 8) {
    return {
      isValid: false,
      error: "비밀번호는 8자 이상이어야 합니다.",
    };
  }

  // 영문, 숫자, 특수문자 조합 체크 (선택사항)
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  if (!hasLetter || !hasNumber) {
    return {
      isValid: false,
      error: "비밀번호는 영문과 숫자를 포함해야 합니다.",
    };
  }

  return { isValid: true };
};

// 파일 크기 포맷팅 함수
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

// 폼 전체 유효성 검사 함수
export interface FormValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

export const validateForm = (
  validations: Record<string, TextValidationResult>
): FormValidationResult => {
  const errors: Record<string, string> = {};

  Object.entries(validations).forEach(([field, validation]) => {
    if (!validation.isValid && validation.error) {
      errors[field] = validation.error;
    }
  });

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

// 유효성 검사 결과를 toast로 표시하는 헬퍼 함수
export const showValidationErrors = (
  errors: string[] | Record<string, string>,
  showErrorToast: (message: string) => void
) => {
  if (Array.isArray(errors)) {
    // 배열 형태의 에러 (파일 검증 등)
    if (errors.length > 0) {
      showErrorToast(errors.join("\n"));
    }
  } else {
    // 객체 형태의 에러 (폼 검증 등)
    const errorMessages = Object.values(errors).filter(Boolean);
    if (errorMessages.length > 0) {
      showErrorToast(errorMessages.join("\n"));
    }
  }
};

// 에러 메시지를 요약하는 함수
export const summarizeErrors = (
  errors: string[],
  maxDisplay: number = 3
): { summary: string; details: string } => {
  if (errors.length === 0) {
    return { summary: "", details: "" };
  }

  if (errors.length <= maxDisplay) {
    return {
      summary: `${errors.length}개 오류가 있습니다.`,
      details: errors.join("\n"),
    };
  }

  const displayedErrors = errors.slice(0, maxDisplay);
  const remainingCount = errors.length - maxDisplay;

  return {
    summary: `${errors.length}개 오류가 있습니다. (처음 ${maxDisplay}개 표시)`,
    details: `${displayedErrors.join()}\n\n... 그리고 ${remainingCount}개 더`,
  };
};
