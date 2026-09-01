import { Cell, Graph } from '@antv/x6'
import { Map as YMap } from 'yjs'

export function debounceByGroup<A extends any[], R>(func: (...args: A) => R, group: (...args: A) => string, delay: number = 40): (...args: A) => R {
  // group key 暂存
  const argsMap = new Map<string, A>()
  const timerMap = new Map<string, number>()
  const resultMap = new Map<string, R>()

  return (...args: A) => {
    const groupKey = group(...args)

    if (resultMap.has(groupKey)) {
      // 存在 则 直接 return
      argsMap.set(groupKey, args)
      return resultMap.get(groupKey)!
    }
    const result = func(...args)
    resultMap.set(groupKey, result)

    const timer = setInterval(() => {
      if (argsMap.has(groupKey)) {
        const execArgs = argsMap.get(groupKey)!
        const currentResult = func(...execArgs)
        argsMap.delete(groupKey)
        resultMap.set(groupKey, currentResult)
      } else {
        const delTimer = timerMap.get(groupKey)
        clearInterval(delTimer)
        resultMap.delete(groupKey)
      }
    }, delay)
    timerMap.set(groupKey, timer)
    return result
  }
}

export function cellToYMap(cell: Cell): YMap<any> {
  const obj = cell.toJSON()
  const entries = Object.entries(obj)
  return new YMap(entries)
}

export function yMapToCell(yMap: YMap<any>, graph: Graph): Cell {
  const data: any = {}
  yMap.forEach((value, key) => {
    data[key] = value
  })
  return graph.parseJSON([data])[0]
}
