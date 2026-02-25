'use client';

/**
 * Reusable UX state component for displaying loading indicators
 */
export function LoadingSpinner({ message = "Loading..." }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 gap-3">
      <div className="w-8 h-8 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin" />
      <p className="text-orange-700 text-sm font-medium">{message}</p>
    </div>
  );
}

/**
 * Reusable UX state component for error messages
 */
export function ErrorAlert({ 
  message, 
  onDismiss,
  retry
}: { 
  message: string;
  onDismiss?: () => void;
  retry?: () => void;
}) {
  return (
    <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-4 rounded">
      <div className="flex">
        <div className="flex-shrink-0">
          <span className="text-red-600 text-lg font-bold">⚠</span>
        </div>
        <div className="ml-3 flex-1">
          <p className="text-sm font-medium text-red-800">{message}</p>
        </div>
        <div className="ml-3 flex gap-2">
          {retry && (
            <button
              onClick={retry}
              className="text-red-600 hover:text-red-800 text-sm font-medium underline"
            >
              Retry
            </button>
          )}
          {onDismiss && (
            <button
              onClick={onDismiss}
              className="text-red-600 hover:text-red-800 text-sm font-medium"
            >
              ✕
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Reusable UX state component for empty states
 */
export function EmptyState({
  title,
  message,
  actionLabel,
  onAction
}: {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="text-center py-12">
      <div className="text-5xl mb-4">📭</div>
      <h3 className="text-lg font-semibold text-gray-700 mb-2">{title}</h3>
      <p className="text-gray-600 mb-6">{message}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-2 rounded shadow"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

/**
 * Reusable UX state component for success messages
 */
export function SuccessAlert({
  message,
  onDismiss
}: {
  message: string;
  onDismiss?: () => void;
}) {
  return (
    <div className="bg-green-50 border-l-4 border-green-500 p-4 mb-4 rounded">
      <div className="flex">
        <div className="flex-shrink-0">
          <span className="text-green-600 text-lg font-bold">✓</span>
        </div>
        <div className="ml-3 flex-1">
          <p className="text-sm font-medium text-green-800">{message}</p>
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="ml-3 text-green-600 hover:text-green-800 text-sm font-medium"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Reusable loading skeleton for forms
 */
export function FormSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <div className="w-1/2 h-10 bg-gray-200 rounded animate-pulse" />
        <div className="w-1/2 h-10 bg-gray-200 rounded animate-pulse" />
      </div>
      <div className="h-10 bg-gray-200 rounded animate-pulse" />
      <div className="h-10 bg-gray-200 rounded animate-pulse" />
      <div className="h-24 bg-gray-200 rounded animate-pulse" />
      <div className="flex gap-4">
        <div className="flex-1 h-10 bg-gray-200 rounded animate-pulse" />
        <div className="flex-1 h-10 bg-gray-200 rounded animate-pulse" />
      </div>
    </div>
  );
}
