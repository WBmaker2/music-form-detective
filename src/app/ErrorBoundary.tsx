import { Component, type ReactNode } from "react";

interface ErrorBoundaryProps {
  readonly children: ReactNode;
}

interface ErrorBoundaryState {
  readonly hasError: boolean;
}

/** 어린이용 실패 화면. 기술 스택이나 원시 오류는 절대 노출하지 않는다(계획 §11). */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mfd-error-panel" role="alert">
          <h1 tabIndex={-1}>활동을 다시 불러오지 못했어요.</h1>
          <p>인터넷 연결이 아니라 파일 문제일 수 있어요. 선생님께 말씀해 주세요.</p>
          <button type="button" className="mfd-button mfd-button-primary" onClick={() => window.location.reload()}>
            처음부터 다시 하기
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
