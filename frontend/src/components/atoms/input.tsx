import React, { useState } from "react";
import clsx from "clsx";
import { colorMap } from "@/style/color-map";

interface BaseInputProps {
  label?: string;
  labelPosition?: "top" | "left" | "inline";
  error?: string;
  showErrorMessage?: boolean;
  helperText?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  placeholder?: string;
  name?: string;
}

interface TextInputProps extends BaseInputProps {
  type: "text" | "password" | "email" | "search";
  value?: string;
  maxLength?: number;
  minLength?: number;
  pattern?: string;
  title?: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
}

interface NumberInputProps extends BaseInputProps {
  type: "number";
  value?: number;
  min?: number;
  max?: number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

interface TextAreaInputProps extends BaseInputProps {
  type: "textarea";
  value?: string;
  rows?: number;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  row?: number;
}

interface SelectInputProps extends BaseInputProps {
  type: "select";
  value?: string;
  options?: { value: string; label: string }[];
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}

interface ButtonInputProps extends BaseInputProps {
  type: "button";
  value?: string;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

interface FileInputProps extends BaseInputProps {
  type: "file";
  value?: string;
  accept?: string;
  multiple?: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  maxLength?: number;
}

interface DateInputProps extends BaseInputProps {
  type: "date";
  value?: string;
  min?: string;          // ⬅️ 추가
  max?: string;          // ⬅️ 추가
  step?: string | number; 
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

type InputProps =
  | TextInputProps
  | NumberInputProps
  | TextAreaInputProps
  | SelectInputProps
  | ButtonInputProps
  | FileInputProps
  | DateInputProps;

export default function Input(props: InputProps) {
  const {
    type,
    label,
    labelPosition = "top",
    error,
    showErrorMessage = true,
    helperText,
    disabled,
    className = "",
    ...rest
  } = props;
  const [showPassword, setShowPassword] = useState(false);

  // 기본 스타일 클래스
  const baseInputClasses = clsx(
    "w-full px-3 py-2.5 border rounded-md transition-colors duration-200",
    "focus:outline-none focus:ring-0 focus:border-orange-500",
    "disabled:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50",
    // 자동완성 스타일 제거
    "autofill:bg-white autofill:shadow-[0_0_0_1000px_white_inset]",
    "[-webkit-autofill]:bg-white [-webkit-autofill]:shadow-[0_0_0_1000px_white_inset]",
    {
      "border-red-500 focus:ring-red-500 focus:border-red-500": error,
      "border-gray-300": !error,
    },
    className
  );

  // Focus 스타일 (color-map.ts orange 사용)
  const getInputStyle = () => {
    if (error) {
      return {};
    }
    return {} as React.CSSProperties;
  };

  const renderInput = () => {
    switch (type) {
      case "text":
      case "email":
      case "search":
        const {
          type: _omitTypeText,
          onKeyDown: textKeyDown,
          ...textProps
        } = rest as TextInputProps;
        return (
          <input
            type={type}
            className={baseInputClasses}
            style={getInputStyle()}
            disabled={disabled}
            onKeyDown={textKeyDown}
            {...textProps}
          />
        );

      case "password":
        const {
          type: _omitTypePassword,
          onKeyDown: passwordKeyDown,
          ...passwordProps
        } = rest as TextInputProps;
        return (
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              className={baseInputClasses}
              style={getInputStyle()}
              disabled={disabled}
              onKeyDown={passwordKeyDown}
              {...passwordProps}
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors cursor-pointer"
              onClick={() => setShowPassword(!showPassword)}
              disabled={disabled}
            >
              {!showPassword ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className="size-6"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88"
                  />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className="size-6"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                  />
                </svg>
              )}
            </button>
          </div>
        );

      case "number":
        const { type: _omitTypeNumber, ...numberProps } =
          rest as NumberInputProps;
        return (
          <input
            type="number"
            className={baseInputClasses}
            style={getInputStyle()}
            disabled={disabled}
            {...numberProps}
          />
        );

      case "textarea":
        const { type: _omitTypeTextarea, ...textareaProps } =
          rest as TextAreaInputProps;
        return (
          <textarea
            className={clsx(baseInputClasses, "resize-none min-h-[80px]")}
            style={getInputStyle()}
            disabled={disabled}
            {...textareaProps}
          />
        );

      case "select":
        const { type: _omitTypeSelect, options = [], ...selectRest } =
          rest as SelectInputProps;
        return (
          <select
            className={clsx(baseInputClasses, "appearance-none bg-white")}
            style={getInputStyle()}
            disabled={disabled}
            {...selectRest}
          >
            <option value="">선택하세요</option>
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );

      case "button":
        const { type: _omitTypeButton, value, ...buttonProps } =
          rest as ButtonInputProps;
        return (
          <button
            type="button"
            className={clsx(
              baseInputClasses,
              "text-white hover:opacity-80 active:opacity-90 cursor-pointer",
              "disabled:bg-gray-400 disabled:hover:bg-gray-400 disabled:opacity-50"
            )}
            style={{
              backgroundColor: colorMap.orange,
              ...getInputStyle(),
            }}
            disabled={disabled}
            {...buttonProps}
          >
            {value}
          </button>
        );

      case "file":
        const { type: _omitTypeFile, ...fileProps } = rest as FileInputProps;
        return (
          <input
            type="file"
            className={clsx(
              baseInputClasses,
              "file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium",
              "file:bg-orange-500 file:text-white file:hover:bg-orange-600"
            )}
            style={
              {
                ...getInputStyle(),
                "--tw-file-bg": colorMap.orange,
                "--tw-file-text": "white",
                "--tw-file-border": "none",
                "--tw-file-shadow": "none",
              } as React.CSSProperties
            }
            disabled={disabled}
            {...fileProps}
          />
        );

      case "date":
        const { type: _omitTypeDate, ...dateProps } = rest as DateInputProps;
        return (
          <input
            type="date"
            className={baseInputClasses}
            style={getInputStyle()}
            disabled={disabled}
            {...dateProps}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="w-full">
      {labelPosition === "top" && label && (
        <label
          className={clsx("block text-sm font-medium mb-2", {
            "text-gray-700": !error,
            "text-red-600": error,
            "opacity-50": disabled,
          })}
        >
          {label}
          {props.required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {labelPosition === "left" && label && (
        <div>
          <div className="flex gap-4 items-center">
            <label
              className={clsx(
                "text-sm font-medium whitespace-nowrap min-w-[80px]",
                {
                  "text-gray-700": !error,
                  "text-red-600": error,
                  "opacity-50": disabled,
                }
              )}
            >
              {label}
              {props.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <div className="flex-1">{renderInput()}</div>
          </div>
          {((error && showErrorMessage) || helperText) && (
            <div className="flex gap-4 mt-1">
              <div className="min-w-[80px]"></div>
              <div className="flex-1">
                {error && showErrorMessage && (
                  <p className="text-sm text-red-600 flex items-center">
                    <svg
                      className="w-4 h-4 mr-1"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {error}
                  </p>
                )}
                {helperText && !error && (
                  <p className="text-sm text-gray-500">{helperText}</p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {labelPosition === "inline" && label && (
        <div className="flex items-center gap-2">
          <label
            className={clsx("text-sm font-medium whitespace-nowrap", {
              "text-gray-700": !error,
              "text-red-600": error,
              "opacity-50": disabled,
            })}
          >
            {label}
            {props.required && <span className="text-red-500 ml-1">*</span>}
          </label>
          {renderInput()}
        </div>
      )}

      {labelPosition === "top" && renderInput()}

      {labelPosition === "top" && error && showErrorMessage && (
        <p className="mt-1 text-sm text-red-600 flex items-center">
          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
          {error}
        </p>
      )}
      {labelPosition === "top" && helperText && !error && (
        <p className="mt-1 text-sm text-gray-500">{helperText}</p>
      )}
    </div>
  );
}
