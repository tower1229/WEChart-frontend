import type { GlobalThemeOverrides } from 'naive-ui'
import { NConfigProvider, darkTheme } from 'naive-ui'
import { computed, defineComponent, watchEffect } from 'vue'
import type { ExtractPropTypes } from 'vue'
import { hex2rgb } from '../utils'
import '../UTypography/font.css'

export const UStyleProviderProps = {
  theme: {
    type: String,
    default: 'dark'
  }
} as const

export type UStyleProviderPropsType = ExtractPropTypes<typeof UStyleProviderProps>

const UStyleProvider = defineComponent({
  name: 'UStyleProvider',
  props: UStyleProviderProps,
  setup(props, ctx) {
    const style = document.createElement('style')
    const isMobile = window.innerWidth < 1024

    document.head.appendChild(style)

    const ColorOverrides = computed(() => {
      return props.theme === 'dark'
        ? {
            primaryColor: '#FF9D00',
            primaryBg: '#473314',
            bodyColor: '#0f0f0f',
            bg1: '#000',
            bg2: '#202428',
            bg3: '#262626',
            bgDetailEmbed: '#191919',
            color1: '#fff',
            color2: '#858E9B',
            color3: '#FFFFFF4D',
            color4: '#E5E5E5',
            colorBorder: '#2C313880',
            colorInputBorder: '#2C3138',
            colorHover: '#2B2F34',
            colorUp: '#7FD482',
            colorDown: '#EF6868',
            colorScrollbar: '#5F6672',
            errorColor: '#F82329',
            successColor: '#21B689',
            warningColor: '#F29F39',
            infoColor: '#6AE0CF'
          }
        : {
            primaryColor: '#FF9D00',
            primaryBg: '#FF9D0066',
            bodyColor: '#fff',
            bg1: '#F5F5F5',
            bg2: '#ECECEC',
            bg3: '#ECECEC',
            bgDetailEmbed: '#FAFAFA',
            color1: '#000000',
            color2: '#282828',
            color3: '#515151',
            color4: '#1E2329',
            colorBorder: '#e0e0e0',
            colorInputBorder: '#e8e8ec',
            colorHover: '#FF9D0066',
            colorUp: '#A80300',
            colorDown: '#007003',
            colorScrollbar: '#dadada',
            errorColor: '#F82329',
            successColor: '#21B689',
            warningColor: '#F29F39',
            infoColor: '#6AE0CF'
          }
    })

    const naiveThemeOverrides = computed<GlobalThemeOverrides>(() => ({
      common: {
        bodyColor: ColorOverrides.value.bodyColor,
        primaryColor: ColorOverrides.value.primaryColor,
        infoColor: ColorOverrides.value.infoColor,
        successColor: ColorOverrides.value.successColor,
        warningColor: ColorOverrides.value.warningColor,
        errorColor: ColorOverrides.value.errorColor,
        primaryColorHover: ColorOverrides.value.primaryColor,
        primaryColorPressed: ColorOverrides.value.primaryColor,
        successColorHover: ColorOverrides.value.successColor,
        successColorPressed: ColorOverrides.value.successColor,
        fontSizeSmall: isMobile ? '14px' : '12px',
        heightSmall: '24px'
      },
      Form: {
        asteriskColor: ColorOverrides.value.errorColor,
        labelFontSizeLeftSmall: isMobile ? '14px' : '12px',
        feedbackFontSizeSmall: isMobile ? '14px' : '12px',
        feedbackHeightSmall: '18px'
      },
      Button: {
        borderRadiusSmall: '2px',
        borderRadiusTiny: '2px'
      },
      Input: {
        border: `1px solid ${ColorOverrides.value.colorInputBorder}`,
        borderFocus: `1px solid ${ColorOverrides.value.primaryColor}`,
        borderHover: `1px solid transparent`,
        borderWarning: `1px solid ${ColorOverrides.value.warningColor}`,
        borderError: `1px solid ${ColorOverrides.value.errorColor}`,
        borderDisabled: `1px solid ${ColorOverrides.value.color3}`,
        placeholderColor: ColorOverrides.value.color3,
        fontSizeSmall: isMobile ? '14px' : '12px',
        suffixTextColor: ColorOverrides.value.color3
      },
      Scrollbar: {
        color: ColorOverrides.value.colorScrollbar,
        colorHover: ColorOverrides.value.primaryColor
      },
      InternalSelection: {
        borderHover: `1px solid transparent`,
        placeholderColor: ColorOverrides.value.color2,
        textColor: 'inherit'
      },
      Tabs: {
        tabFontWeightActive: 700,
        tabPaddingMediumBar: '7px 0'
      },
      Dropdown: {
        optionColorActive: ColorOverrides.value.colorHover
      },
      DataTable: {
        thColor: ColorOverrides.value.bodyColor,
        thTextColor: ColorOverrides.value.color3,
        tdColor: ColorOverrides.value.bodyColor,
        tdTextColor: ColorOverrides.value.color2,
        tdPaddingSmall: isMobile ? '12px 4px 12px 10px' : '10px 4px 10px 10px',
        fontSizeSmall: isMobile ? '14px' : '12px',
        borderColor: ColorOverrides.value.colorBorder
      },
      Pagination: {
        itemColorActive: ColorOverrides.value.primaryBg,
        itemTextColorActive: ColorOverrides.value.primaryColor,
        itemColorHover: ColorOverrides.value.primaryBg,
        itemColorActiveHover: ColorOverrides.value.primaryBg
      },
      Popover: {
        boxShadow: 'none'
      },
      Switch: {
        railColorActive: ColorOverrides.value.primaryColor
      }
    }))

    watchEffect(() => {
      const { r, g, b } = hex2rgb(ColorOverrides.value.primaryColor)
      style.innerHTML = `:root {
        --u-body-color: ${ColorOverrides.value.bodyColor};
        --u-primary-value: ${r}, ${g}, ${b};
        --u-color-1: ${ColorOverrides.value.color1};
        --u-color-2: ${ColorOverrides.value.color2};
        --u-color-3: ${ColorOverrides.value.color3};
        --u-color-4: ${ColorOverrides.value.color4};
        --u-color-border: ${ColorOverrides.value.colorBorder};
        --u-color-hover: ${ColorOverrides.value.colorHover};
        --u-primary-color: ${ColorOverrides.value.primaryColor};
        --u-primary-bg: ${ColorOverrides.value.primaryBg};
        --u-bg-1: ${ColorOverrides.value.bg1};
        --u-bg-2: ${ColorOverrides.value.bg2};
        --u-bg-3: ${ColorOverrides.value.bg3};
        --u-bg-detail: ${ColorOverrides.value.bgDetailEmbed};
        --u-color-up: ${ColorOverrides.value.colorUp};
        --u-color-down: ${ColorOverrides.value.colorDown};
        --u-color-scrollbar: ${ColorOverrides.value.colorScrollbar};
        --u-error-color: ${ColorOverrides.value.errorColor};
        --u-success-color: ${ColorOverrides.value.successColor};
        --u-warning-color: ${ColorOverrides.value.warningColor};
        --u-info-color: ${ColorOverrides.value.infoColor};
      }`
    })

    return () => (
      <NConfigProvider
        themeOverrides={naiveThemeOverrides.value}
        theme={props.theme === 'dark' ? darkTheme : null}
      >
        {ctx.slots.default?.()}
      </NConfigProvider>
    )
  }
})

export default UStyleProvider
