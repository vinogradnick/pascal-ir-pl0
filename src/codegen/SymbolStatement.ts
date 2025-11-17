export class SymbolStatement {
  id: number;
  name: string;
  labelEnter: number;
  labelExit: number;
  /**
   * Создаёт объект метки/символа
   * @param id уникальный идентификатор метки
   * @param name имя метки
   * @param label позиция в IR (индекс инструкции)
   */
  constructor(
    id: number,
    name: string,
    labelEnter: number = 0,
    labelExit: number = 0
  ) {
    this.id = id;
    this.name = name;
    this.labelEnter = labelEnter;
    this.labelExit = labelExit;
  }

  create() {}
}
