
import React, { useState, useCallback } from 'react';
import type { Metadata, AnalysisResult } from './types';
import { APPS_SCRIPT_URL } from './constants';
import { analyzeHandwriting } from './services/geminiService';

// --- Icon Components ---
const UploadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
  </svg>
);

const CopyIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
);

const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
);

const LoadingSpinner = () => (
    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
);

// --- UI Components ---

const Header = () => (
  <header className="w-full bg-white shadow-md p-4 md:p-6 mb-8">
    <div className="max-w-7xl mx-auto text-center">
      <h1 className="text-3xl md:text-4xl font-bold text-slate-800">학생 글 디지털 포트폴리오</h1>
      <p className="text-slate-600 mt-2">손글씨를 사진으로 찍어 올리면 텍스트로 정리하고, 시트에 자동 저장합니다.</p>
    </div>
  </header>
);

interface ImageUploaderProps {
  onImageChange: (file: File | null) => void;
  previewUrl: string | null;
}
const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageChange, previewUrl }) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onImageChange(e.target.files ? e.target.files[0] : null);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
      <h2 className="text-xl font-semibold mb-4">학생 글 사진 업로드</h2>
      <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center bg-slate-50 hover:bg-slate-100 transition-colors">
        <UploadIcon />
        <p className="mt-2 text-sm text-slate-600">이미지 파일을 선택하거나 여기에 끌어다 놓으세요.</p>
        <input type="file" accept="image/png, image/jpeg, image/webp" className="opacity-0 absolute inset-0 w-full h-full cursor-pointer" onChange={handleFileChange} />
      </div>
      {previewUrl && (
        <div className="mt-4">
          <h3 className="text-md font-semibold mb-2">미리보기</h3>
          <img src={previewUrl} alt="업로드된 이미지" className="w-full h-auto object-contain rounded-md border border-slate-300 max-h-60" />
        </div>
      )}
    </div>
  );
};

interface MetadataFormProps {
  metadata: Metadata;
  onMetadataChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}
const MetadataForm: React.FC<MetadataFormProps> = ({ metadata, onMetadataChange }) => {
  const inputStyle = "w-full px-4 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition";
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 mt-6 space-y-4">
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-1">제목</label>
        <input type="text" name="title" id="title" value={metadata.title} onChange={onMetadataChange} placeholder="제목을 입력하세요" className={inputStyle} />
      </div>
      <div>
        <label htmlFor="studentName" className="block text-sm font-medium text-slate-700 mb-1">학생 이름</label>
        <input type="text" name="studentName" id="studentName" value={metadata.studentName} onChange={onMetadataChange} placeholder="학생 이름을 입력하세요" className={inputStyle} />
      </div>
      <div>
        <label htmlFor="studentClass" className="block text-sm font-medium text-slate-700 mb-1">학년/반</label>
        <input type="text" name="studentClass" id="studentClass" value={metadata.studentClass} onChange={onMetadataChange} placeholder="예: 4학년 2반" className={inputStyle} />
      </div>
    </div>
  );
};

interface ResultCardProps {
    title: string;
    content: string;
}
const ResultCard: React.FC<ResultCardProps> = ({ title, content }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        if (!content) return;
        navigator.clipboard.writeText(content).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
            <div className="flex justify-between items-center mb-3">
                <h3 className="text-lg font-semibold">{title}</h3>
                <button 
                    onClick={handleCopy}
                    disabled={!content}
                    className={`px-3 py-1 text-sm rounded-md flex items-center gap-2 transition ${copied ? 'bg-green-100 text-green-700' : 'bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-50'}`}
                >
                    {copied ? <CheckIcon /> : <CopyIcon />}
                    {copied ? '복사됨!' : '복사'}
                </button>
            </div>
            <div className="bg-slate-50 p-4 rounded-md text-sm text-slate-700 whitespace-pre-wrap font-mono h-48 overflow-y-auto border border-slate-200">
                {content || '결과가 여기에 표시됩니다.'}
            </div>
        </div>
    );
};

const CorrectAppsScriptCode = `
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    
    var newRow = [
      data.recordTime, data.title, data.studentName, data.studentClass,
      data.originalText, data.refinedText, data.markdownText
    ];
    sheet.appendRow(newRow);
    
    var response = { status: 'success', message: '데이터가 성공적으로 저장되었습니다.' };
    return ContentService
      .createTextOutput(JSON.stringify(response))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    Logger.log(error.toString());
    var errorResponse = { status: 'error', message: 'Apps Script 오류: ' + error.message };
    return ContentService
      .createTextOutput(JSON.stringify(errorResponse))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Handles browser's preflight OPTIONS request for CORS.
function doOptions(e) {
  // Its presence allows the web app to make the POST request from a different origin.
  // We simply need to return a valid ContentService output.
  // The Apps Script infrastructure handles the necessary CORS headers automatically.
  return ContentService.createTextOutput();
}`;

const CorsFixGuide = ({onDismiss} : {onDismiss: () => void}) => (
    <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg relative mb-6" role="alert">
        <div className="flex justify-between items-start">
            <div>
                <p className="font-bold text-lg mb-2">시트 저장 실패 (Failed to fetch): Google Apps Script 설정 가이드</p>
                <div className="text-left text-sm text-red-800">
                    <p className="mb-4">
                        이 오류는 거의 항상 Google Apps Script의 코드 또는 배포 설정 문제입니다.
                        Apps Script 실행 로그에서 <code className="bg-red-200 p-1 rounded text-red-900 text-xs">TypeError: ...addHeader is not a function</code> 오류를 발견하셨다면, 이전에 제공된 스크립트 코드에 오류가 있었기 때문입니다.
                    </p>
                    <hr className="my-4 border-red-300"/>
                    <h4 className="font-bold mb-2">해결 방법:</h4>
                    <ol className="list-decimal list-inside space-y-4">
                        <li>
                            <strong className="font-semibold">아래의 수정된 코드로 <code className="bg-slate-200 p-1 rounded text-xs text-slate-800">Code.gs</code> 파일 전체를 교체해주세요.</strong>
                            <pre className="bg-slate-800 text-white p-3 rounded-md mt-2 text-xs overflow-x-auto">
                                <code className="whitespace-pre">
                                    {CorrectAppsScriptCode}
                                </code>
                            </pre>
                        </li>
                        <li>
                            <strong className="font-semibold">코드를 수정한 후, 반드시 스크립트를 다시 배포해야 합니다.</strong> (저장만으로는 적용되지 않습니다!)
                            <ul className="list-disc list-inside ml-4 mt-2 text-slate-700">
                                <li>Apps Script 편집기에서 <strong>[배포] &gt; [배포 관리]</strong>로 이동하세요.</li>
                                <li>현재 배포 항목 옆의 <strong>수정(연필 아이콘)</strong>을 클릭하세요.</li>
                                <li>'버전' 드롭다운 메뉴에서 <strong>'새 버전'</strong>을 선택하세요.</li>
                                <li><strong>[배포]</strong> 버튼을 클릭하여 변경사항을 적용하세요.</li>
                            </ul>
                        </li>
                        <li>
                            <strong className="font-semibold">배포 설정도 다시 한번 확인해주세요.</strong>
                            <ul className="list-disc list-inside ml-4 mt-2 text-slate-700">
                                <li><strong>[액세스 권한이 있는 사용자]</strong>는 반드시 <strong>[모든 사용자]</strong>로 설정해야 합니다.</li>
                            </ul>
                        </li>
                    </ol>
                    <hr className="my-4 border-red-300"/>
                    <p>위 단계를 모두 완료한 후, 오른쪽 상단의 <strong>&times;</strong> 버튼을 눌러 이 메시지를 닫고 <strong>[재시도]</strong> 버튼을 클릭하세요.</p>
                </div>
            </div>
            <button onClick={onDismiss} className="ml-4 text-2xl font-bold text-red-500 hover:text-red-700">&times;</button>
        </div>
    </div>
);

// --- Main App Component ---

const App: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<Metadata>({
    title: '',
    studentName: '',
    studentClass: '',
  });
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');


  const handleImageChange = (file: File | null) => {
    setImageFile(file);
    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(null);
    }
  };

  const handleMetadataChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setMetadata(prev => ({ ...prev, [name]: value }));
  };

  const handleAnalyze = async () => {
    if (!imageFile) {
      setError("분석할 이미지를 먼저 업로드해주세요.");
      return;
    }
    setError(null);
    setIsLoading(true);
    setAnalysisResult(null);

    try {
      const result = await analyzeHandwriting(imageFile, metadata);
      setAnalysisResult(result);
    } catch (e: any) {
      setError(e.message || "알 수 없는 오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveToSheet = async () => {
    if (!analysisResult) {
      setError("시트에 저장할 분석 결과가 없습니다.");
      return;
    }
    if (APPS_SCRIPT_URL.includes('YOUR_DEPLOYMENT_ID') || APPS_SCRIPT_URL.length < 20) {
        setError("constants.ts 파일의 APPS_SCRIPT_URL을 실제 배포 URL로 교체해주세요.");
        return;
    }
    setError(null);
    setSaveStatus('saving');

    const payload = {
      recordTime: new Date().toISOString(),
      ...metadata,
      ...analysisResult,
    };

    try {
      const response = await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        headers: {
            // By using 'text/plain', we make this a CORS "simple request".
            // This avoids the need for a preflight (OPTIONS) request, which is often
            // the cause of "Failed to fetch" errors with Google Apps Script.
            // The Apps Script backend can still parse the JSON string from the body.
            'Content-Type': 'text/plain',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        let errorMsg = `HTTP 오류! 상태: ${response.status}`;
        const errorText = await response.text();
        try {
            const errorData = JSON.parse(errorText);
            errorMsg = errorData.message || errorMsg;
        } catch (jsonError) {
            if (errorText) {
                errorMsg = errorText;
            }
        }
        throw new Error(`시트 저장 실패: ${errorMsg}`);
      }

      const result = await response.json();

      if (result.status === 'success') {
          setSaveStatus('success');
          setTimeout(() => setSaveStatus('idle'), 3000);
      } else {
          throw new Error(result.message || 'Apps Script에서 알 수 없는 오류를 반환했습니다.');
      }
    } catch (e: any) {
      console.error("Error saving to sheet:", e);
      if (e.message.includes('Failed to fetch')) {
        setError('CORS_GUIDE');
      } else {
        setError(e.message);
      }
      setSaveStatus('error');
    }
  };
  
  const isAnalyzeDisabled = !imageFile || isLoading;
  const isSaveDisabled = !analysisResult || saveStatus === 'saving' || saveStatus === 'success';

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <Header />
      <main className="max-w-7xl mx-auto p-4 md:p-8">
        {error && error === 'CORS_GUIDE' && <CorsFixGuide onDismiss={() => setError(null)} />}
        {error && error !== 'CORS_GUIDE' && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-6" role="alert">
                <strong className="font-bold">오류: </strong>
                <span className="block sm:inline">{error}</span>
                 <button onClick={() => setError(null)} className="absolute top-0 bottom-0 right-0 px-4 py-3">
                    <span className="text-2xl">&times;</span>
                </button>
            </div>
        )}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column */}
          <div className="flex flex-col gap-6">
            <ImageUploader onImageChange={handleImageChange} previewUrl={previewUrl} />
            <MetadataForm metadata={metadata} onMetadataChange={handleMetadataChange} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 sticky bottom-4">
              <button 
                onClick={handleAnalyze} 
                disabled={isAnalyzeDisabled}
                className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg shadow-md hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
              >
                {isLoading && <LoadingSpinner />}
                {isLoading ? '분석 중...' : '손글씨 분석하기'}
              </button>
              <button 
                onClick={handleSaveToSheet}
                disabled={isSaveDisabled}
                className={`w-full font-bold py-3 px-4 rounded-lg shadow-md transition-all flex items-center justify-center gap-2 ${
                    saveStatus === 'success' ? 'bg-green-500 text-white' : 
                    saveStatus === 'saving' ? 'bg-slate-400 text-white cursor-wait' :
                    saveStatus === 'error' ? 'bg-red-500 text-white hover:bg-red-600' :
                    'bg-green-600 text-white hover:bg-green-700 disabled:bg-slate-400 disabled:cursor-not-allowed'
                }`}
              >
                 {saveStatus === 'saving' ? <LoadingSpinner/> : saveStatus === 'success' ? <CheckIcon /> : null}
                 {
                    saveStatus === 'idle' ? '시트에 저장하기' :
                    saveStatus === 'saving' ? '저장 중...' :
                    saveStatus === 'success' ? '저장 완료!' :
                    saveStatus === 'error' ? '재시도' :
                    '저장하기'
                 }
              </button>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <ResultCard title="원문에 가까운 텍스트" content={isLoading ? "분석 중..." : analysisResult?.originalText ?? ""} />
            <ResultCard title="읽기 좋게 다듬은 텍스트" content={isLoading ? "분석 중..." : analysisResult?.refinedText ?? ""} />
            <ResultCard title="PDF용 원고 (마크다운)" content={isLoading ? "분석 중..." : analysisResult?.markdownText ?? ""} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
