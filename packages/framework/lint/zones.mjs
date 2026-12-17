import { noComments } from './rules/noComments.mjs'

const INTERNAL_IMPORT = {
    group: [
        '@agent-greenhouse/framework/src',
        '@agent-greenhouse/framework/src/**',
        '**/packages/framework/**',
    ],
    message:
        '프레임워크 내부 파일을 직접 가져올 수 없습니다. 공개 진입점 @agent-greenhouse/framework/<모듈>을 쓰세요.',
}

export const productZoneFragment = {
    plugins: { product: { rules: { 'no-comments': noComments } } },
    rules: { 'product/no-comments': 'error' },
    restrictedImportPatterns: [INTERNAL_IMPORT],
}

// 부품 구역(src/ui): 프로젝트가 자기 디자인의 부품을 만드는 자리입니다.
// 생 <button>, <input>, <select>, <a>와 주석(속성 설명)을 쓸 수 있습니다.
// 화면을 통째로 옮겨 금지 규칙을 피하지 못하도록 서버 데이터는 다루지 못하게 합니다.
export const kitZoneFragment = {
    restrictedImportPatterns: [INTERNAL_IMPORT],
    restrictedImports: [
        {
            name: '@agent-greenhouse/framework/data',
            message: [
                '부품(src/ui)은 서버 데이터를 직접 다루지 않습니다.',
                '· 보여 줄 값과 눌렀을 때 할 일은 props로 받으세요.',
                '· 데이터를 불러오는 코드는 그 부품을 쓰는 기능 폴더에 둡니다.',
            ].join('\n'),
        },
    ],
}
