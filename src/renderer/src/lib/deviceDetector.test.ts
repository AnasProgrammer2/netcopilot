import { describe, expect, it } from 'vitest'
import { detectDeviceType, pagingCommandFor } from './deviceDetector'

describe('pagingCommandFor', () => {
  it('uses each platform\'s own command', () => {
    expect(pagingCommandFor('cisco-ios')).toBe('terminal length 0')
    expect(pagingCommandFor('cisco-nxos')).toBe('terminal length 0')
    expect(pagingCommandFor('arista-eos')).toBe('terminal length 0')
    expect(pagingCommandFor('cisco-asa')).toBe('terminal pager 0')
    expect(pagingCommandFor('junos')).toBe('set cli screen-length 0')
    expect(pagingCommandFor('panos')).toBe('set cli pager off')
    expect(pagingCommandFor('huawei-vrp')).toBe('screen-length 0 temporary')
  })

  it('sends nothing where there is no safe one-line command', () => {
    // RouterOS answers "terminal length 0" with "bad command name length".
    expect(pagingCommandFor('mikrotik')).toBeNull()
    expect(pagingCommandFor('fortios')).toBeNull()
    expect(pagingCommandFor('f5-tmos')).toBeNull()
    expect(pagingCommandFor('linux')).toBeNull()
  })

  it('never guesses before the device type is known', () => {
    expect(pagingCommandFor('auto')).toBeNull()
    expect(pagingCommandFor('generic')).toBeNull()
    expect(pagingCommandFor(undefined)).toBeNull()
  })
})

describe('detectDeviceType — MikroTik', () => {
  it('recognises the RouterOS banner', () => {
    expect(detectDeviceType('  MikroTik RouterOS 6.48.6 (c) 1999-2021       http://www.mikrotik.com/\r\n')).toBe('mikrotik')
  })

  it('recognises the RouterOS prompt when the banner is off', () => {
    expect(detectDeviceType('\r\n[admin@edge-gw] > ')).toBe('mikrotik')
    expect(detectDeviceType('[noc@CCR1036.vesnet] /ip route> ')).toBe('mikrotik')
  })
})
