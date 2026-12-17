// 프로젝트의 stylelint.config.mjs가 가져다 쓰는 설정입니다.
//
//     import { createStylelintConfig } from '@agent-greenhouse/framework/stylelint'
//     export default createStylelintConfig()
import { productRules, tokenRules } from '../src/ui/cssLint.mjs'

export { productRules, tokenRules }

/**
 * @param {object} [options]
 * @param {string[]} [options.productFiles] 제품 코드의 CSS. 기본값은 src 아래의 css.
 * @param {string[]} [options.themeFiles] 프로젝트의 색과 크기를 정의하는 파일. 여기에만 색과 px 값을 직접 씁니다. 기본값은 src/ui/theme.css.
 */
export function createStylelintConfig({
    productFiles = ['src/**/*.css'],
    themeFiles = ['src/ui/theme.css'],
} = {}) {
    return {
        rules: {},
        overrides: [
            { files: productFiles, rules: productRules },
            {
                files: themeFiles,
                rules: Object.fromEntries(
                    Object.keys(productRules).map((rule) => [rule, null]),
                ),
            },
        ],
    }
}
