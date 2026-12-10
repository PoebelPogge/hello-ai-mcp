import { Controller, Get, Param, NotFoundException } from '@nestjs/common';
import { TreeService, BranchData } from './tree.service';

@Controller()
export class TreeController {
  constructor(private readonly treeService: TreeService) {}

  @Get('health')
  getHealth() {
    return this.treeService.getHealth();
  }

  @Get('branches')
  getBranches(): BranchData[] {
    return this.treeService.getBranches();
  }

  @Get('branches/:id')
  getBranchById(@Param('id') id: string): BranchData {
    const branch = this.treeService.getBranchById(id);
    if (!branch) {
      throw new NotFoundException(`Ast mit ID "${id}" nicht gefunden`);
    }
    return branch;
  }
}
